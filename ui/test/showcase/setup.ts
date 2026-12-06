// Setup for showcase tests
process.env.SCREENSHOT_ISOLATION = '1';

// Set worker-specific relay URL based on TEST_WORKER_INDEX
const workerIndex = parseInt(process.env.TEST_WORKER_INDEX ?? '0', 10);
const RELAY_BASE_PORT = 7000;
process.env.RELAY_URL = `ws://localhost:${RELAY_BASE_PORT + workerIndex}`;