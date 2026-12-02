import {createHash} from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {AgentSkillRegistry} from './AgentSkillRegistry.js';
import {log} from '../core/utils.js';
import {resolveProjectPath} from '@notention/core';

export interface PluginManifestEntry {
    file: string;
    sha256: string;
    author: string;
    permissions: string[];
    capabilities?: string[];
}

export interface PluginManifest {
    version: number;
    plugins: PluginManifestEntry[];
}

export interface PluginLoaderOptions {
    directory?: string;
    manifestPath?: string;
}

const MANIFEST_VERSION = 1;
const ALLOWED_EXTENSIONS = new Set(['.js', '.mjs']);
const ALLOWED_CAPABILITIES = new Set([
    'browser:navigate',
    'browser:screenshot',
    'browser:scrape',
    'browser:interact',
    'network:fetch',
    'network:transmit',
    'filesystem:read',
    'filesystem:write',
    'system:exec',
    'skills:read',
    'skills:write',
]);

function deny(reason: string): void {
    log('PluginLoader', `Denied: ${reason}`);
}

function sha256(value: Buffer): string {
    return createHash('sha256').update(value).digest('hex');
}

export class PluginLoader {
    private installedPath: string;
    private manifestPath: string;

    constructor(
        private registry: AgentSkillRegistry,
        options: PluginLoaderOptions = {}
    ) {
        this.installedPath = options.directory ?? resolveProjectPath(import.meta.url, 'data', 'skills');
        this.manifestPath = options.manifestPath ?? path.join(this.installedPath, 'manifest.json');
    }

    async loadPlugins(): Promise<void> {
        const manifest = await this.readManifest();
        if (!manifest) return;

        let files: string[];
        try {
            files = await fs.readdir(this.installedPath);
        } catch {
            deny(`skills directory missing: ${this.installedPath}`);
            return;
        }

        const listed = new Map(manifest.plugins.map(entry => [entry.file, entry]));
        for (const file of files) {
            if (file === 'manifest.json' || ALLOWED_EXTENSIONS.has(path.extname(file))) continue;
            if (file.endsWith('.ts')) deny(`unlisted/unverifiable plugin file: ${file}`);
        }

        for (const file of files) {
            if (!ALLOWED_EXTENSIONS.has(path.extname(file))) continue;
            const entry = listed.get(file);
            if (!entry) {
                deny(`file is not listed in manifest: ${file}`);
                continue;
            }
            await this.loadPlugin(entry);
        }
    }

    private async readManifest(): Promise<PluginManifest | null> {
        try {
            const parsed = JSON.parse(await fs.readFile(this.manifestPath, 'utf-8')) as PluginManifest;
            if (parsed.version !== MANIFEST_VERSION || !Array.isArray(parsed.plugins)) {
                deny(`unsupported manifest version in ${this.manifestPath}`);
                return null;
            }
            return parsed;
        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
                log('PluginLoader', 'No plugin manifest; external plugins disabled');
                return null;
            }
            deny(`unreadable manifest: ${(error as Error).message}`);
            return null;
        }
    }

    private async loadPlugin(entry: PluginManifestEntry): Promise<void> {
        if (path.basename(entry.file) !== entry.file) {
            deny(`manifest file escapes skills directory: ${entry.file}`);
            return;
        }
        if (!entry.author || !Array.isArray(entry.permissions) || entry.permissions.length === 0) {
            deny(`${entry.file}: missing author or permissions`);
            return;
        }
        const denied = [...entry.permissions, ...(entry.capabilities ?? [])]
            .filter(permission => !ALLOWED_CAPABILITIES.has(permission));
        if (denied.length > 0) {
            deny(`${entry.file}: unlisted capabilities (${denied.join(', ')})`);
            return;
        }

        const pluginPath = path.join(this.installedPath, entry.file);
        let contents: Buffer;
        try {
            contents = await fs.readFile(pluginPath);
        } catch {
            deny(`${entry.file}: file missing`);
            return;
        }
        if (sha256(contents) !== entry.sha256.toLowerCase()) {
            deny(`${entry.file}: sha256 mismatch`);
            return;
        }

        try {
            const module = await import(pathToFileURL(pluginPath).href);
            const SkillClass = module.default ?? module.Skill;
            if (typeof SkillClass !== 'function') {
                deny(`${entry.file}: no Skill export`);
                return;
            }
            const skill = new SkillClass();
            if (!skill.id || !skill.name) {
                deny(`${entry.file}: skill missing id or name`);
                return;
            }
            this.registry.register(skill, {
                tags: ['external', 'plugin', ...entry.permissions],
                author: entry.author,
            });
            log('PluginLoader', `Loaded verified plugin: ${skill.name} (${entry.file})`);
        } catch (error) {
            deny(`${entry.file}: import failed (${(error as Error).message})`);
        }
    }
}
