import {afterEach, describe, expect, it, vi} from 'vitest';
import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {PluginLoader, type PluginManifest} from '../../skills/PluginLoader.js';

const directories: string[] = [];

async function createPluginDir(): Promise<string> {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'notention-plugin-'));
    directories.push(directory);
    return directory;
}

async function writePlugin(directory: string, file: string, source: string): Promise<string> {
    await fs.writeFile(path.join(directory, file), source);
    return createHash('sha256').update(source).digest('hex');
}

async function writeManifest(directory: string, manifest: PluginManifest): Promise<void> {
    await fs.writeFile(path.join(directory, 'manifest.json'), JSON.stringify(manifest));
}

function createRegistry() {
    return {register: vi.fn()};
}

const pluginSource = `
export default class Plugin {
    id = 'external-plugin';
    name = 'External plugin';
}
`;

afterEach(async () => {
    await Promise.all(directories.splice(0).map(directory => fs.rm(directory, {recursive: true, force: true})));
});

describe('PluginLoader', () => {
    it('loads a manifest-listed, hash-verified plugin', async () => {
        const directory = await createPluginDir();
        const sha256 = await writePlugin(directory, 'plugin.mjs', pluginSource);
        await writeManifest(directory, {
            version: 1,
            plugins: [{file: 'plugin.mjs', sha256, author: 'Ada', permissions: ['skills:read']}],
        });
        const registry = createRegistry();

        await new PluginLoader(registry as never, {directory}).loadPlugins();

        expect(registry.register).toHaveBeenCalledTimes(1);
        expect(registry.register.mock.calls[0][0].id).toBe('external-plugin');
        expect(registry.register.mock.calls[0][1]).toMatchObject({author: 'Ada'});
    });

    it('rejects a hash mismatch', async () => {
        const directory = await createPluginDir();
        await writePlugin(directory, 'plugin.mjs', pluginSource);
        await writeManifest(directory, {
            version: 1,
            plugins: [{file: 'plugin.mjs', sha256: '0'.repeat(64), author: 'Ada', permissions: ['skills:read']}],
        });
        const registry = createRegistry();

        await new PluginLoader(registry as never, {directory}).loadPlugins();

        expect(registry.register).not.toHaveBeenCalled();
    });

    it('rejects a plugin without permissions', async () => {
        const directory = await createPluginDir();
        const sha256 = await writePlugin(directory, 'plugin.mjs', pluginSource);
        await writeManifest(directory, {
            version: 1,
            plugins: [{file: 'plugin.mjs', sha256, author: 'Ada', permissions: []}],
        });
        const registry = createRegistry();

        await new PluginLoader(registry as never, {directory}).loadPlugins();

        expect(registry.register).not.toHaveBeenCalled();
    });

    it('ignores unlisted files, including TypeScript', async () => {
        const directory = await createPluginDir();
        await writePlugin(directory, 'unlisted.mjs', pluginSource);
        await writePlugin(directory, 'unsafe.ts', pluginSource);
        await writeManifest(directory, {version: 1, plugins: []});
        const registry = createRegistry();

        await new PluginLoader(registry as never, {directory}).loadPlugins();

        expect(registry.register).not.toHaveBeenCalled();
    });
});
