import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { MovieMaker, type MovieOptions } from './movie_maker.js';
import { SCENARIOS, generateScenario } from './scenarios/index.js';
import { startDashboard } from './dashboard/server.js';
import { MOVIE_SERVER_CONFIG } from './constants.js';
import type { RunEvent } from './types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class MovieServer {
    private app = express();
    private server: any;
    private currentJob: {
        maker: MovieMaker;
        logs: string[];
        runEvents: RunEvent[];
        status: 'running' | 'completed' | 'failed' | 'cancelled';
        scenarioName: string;
        dashboardPort: number;
    } | null = null;

    constructor(
        private relayUrl: string,
        private uiPort: number
    ) {
        this.setupRoutes();
    }

    private setupRoutes() {
        this.app.use(express.json());

        // CORS
        this.app.use((req, res, next) => {
            res.header('Access-Control-Allow-Origin', '*');
            res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
            res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
            next();
        });

        // API
        this.app.get('/api/scenarios', (_, res) => res.json(Object.keys(SCENARIOS)));

        this.app.get('/api/status', (_, res) => {
            res.json({
                job: this.currentJob ? {
                    status: this.currentJob.status,
                    scenario: this.currentJob.scenarioName,
                    logs: this.currentJob.logs,
                    runEvents: this.currentJob.runEvents,
                    dashboardPort: this.currentJob.dashboardPort
                } : null
            });
        });

        this.app.post('/api/jobs', async (req, res) => {
            if (this.currentJob?.status === 'running') {
                return res.status(409).json({ error: "Job already running" });
            }

            const { scenarioName, agentCount, duration } = req.body;
            const scenario = (scenarioName === 'generate' || !scenarioName)
                ? generateScenario(agentCount || 5, duration || 30)
                : SCENARIOS[scenarioName];

            if (!scenario) {
                return res.status(404).json({ error: "Scenario not found" });
            }

            const logs: string[] = [];
            const runEvents: RunEvent[] = [];
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const outputDir = path.resolve(process.cwd(), 'movies', `${scenario.name}-${timestamp}`);
            const dashboardPort = MOVIE_SERVER_CONFIG.dashboardPortBase + Math.floor(Math.random() * MOVIE_SERVER_CONFIG.dashboardPortRange);

            const options: MovieOptions = {
                framerate: 24,
                resolution: { width: 1920, height: 1080 },
                uiPort: this.uiPort,
                dashboardPort,
                outputDir,
                skipUiServer: true,
                onProgress: (msg) => logs.push(msg),
                onError: (err) => logs.push(`Error: ${err.message}`)
            };

            const maker = new MovieMaker(this.relayUrl, options);
            // Hook into run events
            maker.onRunEvent = (event) => runEvents.push(event);
            this.currentJob = {
                maker,
                logs,
                runEvents,
                status: 'running',
                scenarioName: scenario.name,
                dashboardPort
            };

            res.json({ success: true, jobId: scenario.name });

            try {
                await maker.start(scenario);
                if (this.currentJob) this.currentJob.status = 'completed';
            } catch {
                if (this.currentJob) this.currentJob.status = 'failed';
            }
            return;
        });

        this.app.post('/api/jobs/cancel', async (_, res) => {
            if (this.currentJob?.status === 'running') {
                await this.currentJob.maker.cancel();
                this.currentJob.status = 'cancelled';
                return res.json({ success: true });
            } else {
                return res.status(400).json({ error: "No running job" });
            }
        });

        this.app.get('/api/movies', (_, res) => {
            const moviesDir = path.resolve(process.cwd(), 'movies');
            if (!fs.existsSync(moviesDir)) return res.json([]);

            const movies = fs.readdirSync(moviesDir)
                .filter(f => fs.statSync(path.join(moviesDir, f)).isDirectory())
                .map(d => {
                    const movieDir = path.join(moviesDir, d);
                    const videoPath = path.join(movieDir, 'simulation.mp4');
                    const hasVideo = fs.existsSync(videoPath);
                    if (!hasVideo) return null;

                    const stats = fs.statSync(videoPath);
                    let duration: number | undefined;
                    // Try to read duration from metadata file if available
                    const metaPath = path.join(movieDir, 'metadata.json');
                    if (fs.existsSync(metaPath)) {
                        try {
                            const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
                            duration = meta.duration;
                        } catch {}
                    }

                    return {
                        name: d,
                        path: `/movies/${d}/simulation.mp4`,
                        size: stats.size,
                        createdAt: stats.mtime.toISOString(),
                        duration,
                    };
                })
                .filter((m): m is NonNullable<typeof m> => m !== null);

            return res.json(movies);
        });

        this.app.delete('/api/movies/:name', (req, res) => {
            const name = req.params.name;
            // Prevent path traversal
            if (!/^[a-zA-Z0-9_-]+$/.test(name) || name.includes('..')) {
                return res.status(400).json({ error: "Invalid movie name" });
            }

            const dir = path.resolve(process.cwd(), 'movies', name);

            // Ensure the resolved path is inside the movies directory
            const moviesDir = path.resolve(process.cwd(), 'movies');
            if (!dir.startsWith(moviesDir)) {
                 return res.status(400).json({ error: "Invalid path" });
            }

            if (fs.existsSync(dir)) {
                fs.rmSync(dir, { recursive: true, force: true });
                return res.json({ success: true });
            } else {
                return res.status(404).json({ error: "Movie not found" });
            }
        });

        // Video metadata endpoint for HelpVideoPlayer
        this.app.get('/videos/:videoId.json', (req, res) => {
            const videoId = req.params.videoId;
            const moviesDir = path.resolve(process.cwd(), 'movies');
            
            if (!fs.existsSync(moviesDir)) {
                return res.status(404).json({ error: "No movies found" });
            }

            // Find movie directory containing this videoId
            const movieDirs = fs.readdirSync(moviesDir)
                .filter(f => fs.statSync(path.join(moviesDir, f)).isDirectory());

            let videoMetaPath: string | null = null;
            for (const dir of movieDirs) {
                const metaPath = path.join(moviesDir, dir, 'video.json');
                if (fs.existsSync(metaPath)) {
                    try {
                        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
                        if (meta.id === videoId) {
                            videoMetaPath = metaPath;
                            break;
                        }
                    } catch {}
                }
            }

            if (videoMetaPath) {
                return res.sendFile(videoMetaPath);
            } else {
                return res.status(404).json({ error: `Video not found: ${videoId}` });
            }
        });

        // List all available videos
        this.app.get('/videos', (_, res) => {
            const moviesDir = path.resolve(process.cwd(), 'movies');
            if (!fs.existsSync(moviesDir)) return res.json([]);

            const videos = fs.readdirSync(moviesDir)
                .filter(f => fs.statSync(path.join(moviesDir, f)).isDirectory())
                .map(d => {
                    const metaPath = path.join(moviesDir, d, 'video.json');
                    if (!fs.existsSync(metaPath)) return null;
                    try {
                        return JSON.parse(fs.readFileSync(metaPath, 'utf-8'));
                    } catch {
                        return null;
                    }
                })
                .filter((v): v is NonNullable<typeof v> => v !== null);

            return res.json(videos);
        });

        this.app.use('/movies', express.static(path.resolve(process.cwd(), 'movies')));

        const uiBuildDir = path.resolve(__dirname, '../dist/ui');
        if (fs.existsSync(uiBuildDir)) {
             this.app.use(express.static(uiBuildDir));
             this.app.get('*', (req, res, next) => {
                 if (req.path.startsWith('/api') || req.path.startsWith('/movies')) return next();
                 res.sendFile(path.join(uiBuildDir, 'index.html'));
             });
        }
    }

    start(port: number) {
        this.server = this.app.listen(port, () => console.log(`Movie UI Server running at http://localhost:${port}`));
        return this.server;
    }
}
