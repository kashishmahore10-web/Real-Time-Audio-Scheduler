import { useState, useEffect } from 'react'
import './App.css'

const STATUS_COLORS = {
  Disconnected: 'bg-slate-600',
  Connecting: 'bg-sky-500 animate-pulse',
  Streaming: 'bg-teal-500',
  Stopped: 'bg-red-500',
  Error: 'bg-red-700',
};

function App() {
  const [status, setStatus] = useState('Disconnected'); // Disconnected, Connecting, Streaming, Stopped
  const [logs, setLogs] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    const color = type === 'error' ? 'text-red-400' : type === 'warn' ? 'text-amber-400' : 'text-slate-300';
    setLogs(prevLogs => [{ timestamp, message, color }, ...prevLogs]);
  };

  const handleStart = () => {
    if (isStreaming) return;
    setIsStreaming(true);
    setStatus("Connecting...");
    setLogs([]); // Clear previous logs
    addLog("Frontend initialized.");
    addLog("Attempting to connect to backend service...", "warn");

    // Simulate a successful connection and streaming
    setTimeout(() => {
      setStatus("Streaming");
      addLog("Connection successful. Streaming audio.");
      addLog("Received chunk from Cartesia, repackaging...");
    }, 3000);

    setTimeout(() => {
      addLog("Sent 60ms chunk to TeleCMI.");
    }, 3060);
  };

  const handleStop = () => {
    if (!isStreaming) return;
    setIsStreaming(false);
    setStatus("Stopped");
    addLog("Streaming stopped by user.", "warn");
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 antialiased">
      <div className="w-full max-w-4xl bg-slate-800/40 backdrop-blur-xl rounded-2xl shadow-2xl shadow-black/20 p-8 border border-slate-700">
        
        {/* Header */}
        <header className="text-center mb-6">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-sky-400">Real-Time Audio Scheduler</h1>
          <p className="text-slate-400 mt-2">
            A bridge between Cartesia TTS and TeleCMI Telephony
          </p>
        </header>

        {/* Status & Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-black/30 p-4 rounded-xl mb-6 border border-slate-700">
          <div className="flex items-center gap-3">
            <span className="text-lg font-medium text-slate-200">Status:</span>
            <span className={`px-4 py-1 rounded-full text-sm font-semibold text-white ${STATUS_COLORS[status]}`}>
              {status}
            </span>
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleStart}
              disabled={isStreaming}
              className="px-6 py-2 bg-teal-600 text-white font-semibold rounded-lg shadow-lg hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-opacity-75 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-200"
            >
              Start Stream
            </button>
            <button
              onClick={handleStop}
              disabled={!isStreaming}
              className="px-6 py-2 bg-amber-600 text-white font-semibold rounded-lg shadow-lg hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-opacity-75 disabled:bg-slate-500 disabled:cursor-not-allowed transition-all duration-200"
            >
              Stop Stream
            </button>
          </div>
        </div>

        {/* Logs */}
        <main className="bg-slate-900/70 p-6 rounded-xl shadow-inner border border-slate-700">
          <h2 className="text-2xl font-semibold mb-4 text-white">Live Logs</h2>
          <div className="bg-black/50 font-mono text-sm p-4 rounded-lg h-96 overflow-y-auto border border-slate-700">
            {logs.length > 0 ? logs.map((log, index) => (
              <div key={index} className="flex">
                <span className="text-slate-500 mr-4">{log.timestamp}</span>
                <span className={log.color}>{log.message}</span>
              </div>
            )) : (
              <div className="text-gray-500">Click "Start Stream" to see logs...</div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
