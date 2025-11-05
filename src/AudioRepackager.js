/**
 * Handles buffering variable-length audio chunks and repackaging them
 * into fixed-size chunks.
 */
export class AudioRepackager {
    constructor(sampleRate, chunkDurationMs) {
        // Calculate chunk size: sampleRate * durationInSeconds * bytesPerSample (2 for 16-bit)
        this.chunkSize = sampleRate * (chunkDurationMs / 1000) * 2;
        this.buffer = Buffer.alloc(0);
        console.log(`AudioRepackager initialized. Target chunk size: ${this.chunkSize} bytes.`);
    }

    /**
     * Adds incoming audio data to the internal buffer.
     * @param {Buffer} dataChunk - A chunk of audio data from the source.
     */
    addChunk(dataChunk) {
        this.buffer = Buffer.concat([this.buffer, dataChunk]);
    }

    /**
     * Checks if a full chunk of the target size is available in the buffer.
     * @returns {boolean}
     */
    hasChunk() {
        return this.buffer.length >= this.chunkSize;
    }

    /**
     * Retrieves the next fixed-size audio chunk from the buffer.
     * Returns null if a full chunk is not available.
     * @returns {Buffer|null}
     */
    getNextChunk() {
        if (!this.hasChunk()) {
            return null;
        }

        const chunk = this.buffer.subarray(0, this.chunkSize);
        this.buffer = this.buffer.subarray(this.chunkSize);
        return chunk;
    }

    getBufferSize() {
        return this.buffer.length;
    }
}