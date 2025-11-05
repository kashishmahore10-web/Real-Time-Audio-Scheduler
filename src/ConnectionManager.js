import WebSocket from 'ws';

/**
 * Manages a single WebSocket connection with automatic reconnection.
 */
class ManagedSocket {
    constructor(url, name) {
        this.url = url;
        this.name = name;
        this.ws = null;
        this.reconnectInterval = 5000; // 5 seconds
        this.onMessage = () => {};
        this.onOpen = () => {};
    }

    connect() {
        console.log(`[${this.name}] Connecting to ${this.url}...`);
        this.ws = new WebSocket(this.url);

        this.ws.on('open', () => {
            console.log(`[${this.name}] Connection successful.`);
            this.onOpen(this.ws);
        });

        this.ws.on('message', (data) => {
            this.onMessage(data);
        });

        this.ws.on('close', () => {
            console.log(`[${this.name}] Connection closed. Attempting to reconnect in ${this.reconnectInterval / 1000}s...`);
            setTimeout(() => this.connect(), this.reconnectInterval);
        });

        this.ws.on('error', (err) => {
            console.error(`[${this.name}] WebSocket error:`, err.message);
            // The 'close' event will be fired next, triggering reconnection.
        });
    }

    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(data);
        } else {
            console.error(`[${this.name}] Cannot send data, socket is not open.`);
        }
    }

    get readyState() {
        return this.ws ? this.ws.readyState : WebSocket.CLOSED;
    }

    get OPEN() {
        return WebSocket.OPEN;
    }
}

/**
 * Creates and manages connections for Cartesia and TeleCMI.
 */
export function createConnections(config) {
    const cartesiaSocket = new ManagedSocket(config.cartesiaUrl, 'Cartesia');
    const telecmiSocket = new ManagedSocket(config.telecmiUrl, 'TeleCMI');

    // Specific logic for Cartesia connection
    cartesiaSocket.onOpen = (ws) => {
        // This is where you would send the initial configuration message to Cartesia
        // This is a placeholder based on their likely API design.
        // Please consult Cartesia's documentation for the exact format.
        const initMessage = {
            api_key: config.cartesiaApiKey,
            text: "Hello, this is a test of the real-time audio scheduler.",
            voice_id: "your_chosen_voice_id", // e.g., a specific voice model
            output_format: {
                sample_rate: config.sampleRate,
                encoding: "pcm_s16le",
                container: "none"
            }
        };
        ws.send(JSON.stringify(initMessage));
        console.log("[Cartesia] Sent initialization message.");
    };

    // Start the connection process
    cartesiaSocket.connect();
    telecmiSocket.connect();

    return {
        cartesiaSocket,
        telecmiSocket
    };
}