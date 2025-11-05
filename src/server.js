import 'dotenv/config';
import { AudioRepackager } from './AudioRepackager.js';
import { Scheduler } from './Scheduler.js';
import { createConnections } from './ConnectionManager.js';

console.log("Starting Real-Time Audio Scheduler...");

// 1. Configuration
const config = {
    cartesiaApiKey: process.env.CARTESIA_API_KEY,
    cartesiaUrl: process.env.CARTESIA_WEBSOCKET_URL,
    telecmiUrl: process.env.TELECMI_WEBSOCKET_URL,
    sampleRate: parseInt(process.env.SAMPLE_RATE, 10) || 8000,
    chunkDurationMs: parseInt(process.env.CHUNK_DURATION_MS, 10) || 60,
};

if (!config.cartesiaApiKey || !config.cartesiaUrl || !config.telecmiUrl) {
    console.error("FATAL: Missing required environment variables. Check your .env file.");
    process.exit(1);
}

// 2. Initialization
const repackager = new AudioRepackager(config.sampleRate, config.chunkDurationMs);
const { cartesiaSocket, telecmiSocket } = createConnections(config);
const scheduler = new Scheduler(repackager, telecmiSocket, config.chunkDurationMs);

// 3. Wire up the data flow
cartesiaSocket.onMessage = (data) => {
    // Assuming 'data' is a Buffer containing raw PCM audio
    if (Buffer.isBuffer(data)) {
        repackager.addChunk(data);
    } else {
        // Cartesia might send status messages as JSON strings
        console.log(`[Cartesia] Received non-audio message: ${data}`);
    }
};

// Start the scheduler once the destination socket is open
telecmiSocket.onOpen = () => {
    console.log("[TeleCMI] Connection open. Starting scheduler.");
    scheduler.start();
};

console.log("Scheduler setup complete. Waiting for connections...");