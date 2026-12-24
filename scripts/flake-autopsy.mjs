// Flake autopsy (TODO53 WS-3.2): summarize Playwright test-results/ artifacts
// or aggregate N JSON reporter runs into a flake-rate report.
import {readdirSync, readFileSync, statSync, writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname, resolve} from 'node:path';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
    const i = args.indexOf(`--${name}`);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const resultsDir = resolve(flag('results', 'test-results'));
const runsDir = flag('runs') ? resolve(flag('runs')) : undefined;
const outPath = flag('out') ? resolve(flag('out')) : undefined;

const readJson = (file) => {
    try {
        return JSON.parse(readFileSync(file, 'utf-8'));
    } catch (err) {
        throw new Error(`Cannot parse ${file}: ${err.message}`);
    }
};

const singleRun = () => {
    const lastRunPath = join(resultsDir, '.last-run.json');
    let lastRun;
    try {
        lastRun = readJson(lastRunPath);
    } catch {
        return {mode: 'single', resultsDir, status: 'no-run', failedTests: [], failures: [], flakeRate: null};
    }
    const failures = readdirSync(resultsDir, {withFileTypes: true})
        .filter(entry => entry.isDirectory())
        .map(entry => {
            const dir = join(resultsDir, entry.name);
            const context = join(dir, 'error-context.md');
            const files = readdirSync(dir);
            return {
                name: entry.name,
                artifacts: files,
                errorContext: statSync(context, {throwIfNoEntry: false}) ? readFileSync(context, 'utf-8').slice(0, 2000) : undefined,
            };
        });
    return {
        mode: 'single',
        resultsDir,
        status: lastRun.status ?? 'unknown',
        failedTestCount: (lastRun.failedTests ?? []).length,
        failedTests: lastRun.failedTests ?? [],
        failures,
        flakeRate: null,
    };
};

const multiRun = () => {
    const files = readdirSync(runsDir)
        .filter(f => f.endsWith('.json'))
        .map(f => join(runsDir, f))
        .sort();
    if (!files.length) throw new Error(`No JSON reports in ${runsDir}`);

    const byTest = new Map();
    for (const file of files) {
        const report = readJson(file);
        for (const suite of report.suites ?? []) {
            const walk = (s) => {
                for (const spec of s.specs ?? []) {
                    const id = [...(s.title ? [s.title] : []), spec.title].join(' › ');
                    const entry = byTest.get(id) ?? {title: id, file: spec.file, runs: []};
                    for (const test of spec.tests ?? []) {
                        for (const result of test.results ?? []) {
                            entry.runs.push({status: result.status, retry: result.retry, duration: result.duration});
                        }
                    }
                    byTest.set(id, entry);
                }
                for (const child of s.suites ?? []) walk(child);
            };
            walk(suite);
        }
    }

    const tests = [...byTest.values()].map(entry => {
        const statuses = new Set(entry.runs.map(r => r.status));
        const passed = entry.runs.filter(r => r.status === 'passed').length;
        const failed = entry.runs.filter(r => r.status === 'failed' || r.status === 'timedOut').length;
        return {
            ...entry,
            passed,
            failed,
            flaky: statuses.has('passed') && statuses.has('failed'),
        };
    });
    const flaky = tests.filter(t => t.flaky);
    return {
        mode: 'multi',
        runsDir,
        runCount: files.length,
        totalTests: tests.length,
        flakyTests: flaky.length,
        flakeRate: tests.length ? flaky.length / tests.length : 0,
        tests: tests.map(t => ({...t, tag: t.flaky ? 'flaky:' : undefined})),
    };
};

const report = runsDir ? multiRun() : singleRun();
const text = JSON.stringify(report, null, 2) + '\n';
if (outPath) {
    mkdirSync(dirname(outPath), {recursive: true});
    writeFileSync(outPath, text);
    console.log(`Flake autopsy written to ${outPath}`);
} else {
    console.log(text);
}
