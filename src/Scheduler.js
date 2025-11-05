/**
 * Manages the real-time pacing of sending audio chunks.
 */
export class Scheduler {
    constructor(repackager, destinationSocket, chunkIntervalMs) {
        this.repackager = repackager;
        this.destinationSocket = destinationSocket;
        this.chunkIntervalMs = chunkIntervalMs;
        this.timer = null;
        this.isRunning = false;
    }

    start() {
        if (this.isRunning) {
            console.log("Scheduler is already running.");
            return;
        }

        this.isRunning = true;
        console.log(`Scheduler started with a ${this.chunkIntervalMs}ms interval.`);

        this.timer = setInterval(() => {
            if (this.destinationSocket.readyState !== this.destinationSocket.OPEN) {
                console.warn("Destination socket is not open. Skipping chunk send.");
                return;
            }

            const chunk = this.repackager.getNextChunk();
            if (chunk) {
                this.destinationSocket.send(chunk);
            } else {
                // Buffer underflow - not enough data for a full chunk
                console.warn("Buffer underflow: No chunk available to send.");
            }
        }, this.chunkIntervalMs);
    }

    stop() {
        if (!this.isRunning) return;
        clearInterval(this.timer);
        this.timer = null;
        this.isRunning = false;
        console.log("Scheduler stopped.");
    }
}