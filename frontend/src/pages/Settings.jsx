import React, { useState, useEffect } from "react";
import axios from "axios";
import { Play, Square, RotateCcw, Monitor as MonitorIcon, CheckCircle2, Info } from "lucide-react";

export function Settings() {
  const [interfaces, setInterfaces] = useState([]);
  const [selectedInterface, setSelectedInterface] = useState("");
  const [status, setStatus] = useState("Stopped");
  const [message, setMessage] = useState("");

  const fetchStatus = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/summary");
      setStatus(response.data.status);
      if (response.data.interface) setSelectedInterface(response.data.interface);
    } catch (err) {
      console.error("Error fetching status:", err);
    }
  };

  const fetchInterfaces = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/interfaces");
      setInterfaces(response.data);
      const WIFI_DEVICE = "\\Device\\NPF_{56067979-76ED-4240-BE90-689F65D8962F}";
      if (response.data.length > 0 && !selectedInterface) {
        const wifi = response.data.find((i) => i === WIFI_DEVICE);
        setSelectedInterface(wifi || response.data[0]);
      }
    } catch (err) {
      console.error("Error fetching interfaces:", err);
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchInterfaces();
  }, []);

  const showMsg = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 4000);
  };

  const refetchStatus = async (delayMs = 500) => {
    await new Promise((r) => setTimeout(r, delayMs));
    await fetchStatus();
  };

  const handleStart = async () => {
    if (!selectedInterface) return showMsg("Please select an interface first.");
    try {
      await axios.post("http://localhost:5000/api/control/start", { interface: selectedInterface });
      showMsg("Starting capture…");
      await refetchStatus(1000);
      if (status === "Running") {
        showMsg("Monitoring started successfully.");
      }
    } catch (err) {
      showMsg("Failed to start monitoring.");
      await refetchStatus();
    }
  };

  const handleStop = async () => {
    try {
      await axios.post("http://localhost:5000/api/control/stop");
      showMsg("Monitoring stopped.");
      await refetchStatus();
    } catch (err) {
      showMsg("Failed to stop monitoring.");
    }
  };

  const handleReset = async () => {
    try {
      await axios.post("http://localhost:5000/api/control/reset");
      showMsg("Statistics reset successfully.");
      await refetchStatus();
    } catch (err) {
      showMsg("Failed to reset statistics.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Interface selection */}
      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <MonitorIcon className="h-5 w-5 text-accent" />
          <h2 className="text-lg font-semibold">Network Interface</h2>
        </div>
        <div className="space-y-3">
          <label className="block text-sm font-medium text-muted">Select interface to capture</label>
          <select
            value={selectedInterface}
            onChange={(e) => setSelectedInterface(e.target.value)}
            className="w-full h-11 bg-border/30 border border-border rounded-lg px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
          >
            <option value="">Select an interface…</option>
            {(() => {
              const FRIENDLY_NAMES = {
                "\\Device\\NPF_{56067979-76ED-4240-BE90-689F65D8962F}": "Wi-Fi",
                "\\Device\\NPF_{4E79025F-753A-4D7C-BA4D-4FA7BB6AD8CB}": "Ethernet",
              };
              const getName = (iface) => FRIENDLY_NAMES[iface] || iface;
              const priority = ["Wi-Fi", "Ethernet"];
              const sorted = [...interfaces].sort((a, b) => {
                const ai = priority.indexOf(getName(a));
                const bi = priority.indexOf(getName(b));
                if (ai !== -1 && bi !== -1) return ai - bi;
                if (ai !== -1) return -1;
                if (bi !== -1) return 1;
                return 0;
              });
              return sorted.map((iface) => (
                <option key={iface} value={iface}>{getName(iface)}</option>
              ));
            })()}
          </select>
          <p className="text-xs text-muted flex items-center gap-1">
            <Info className="h-3 w-3" /> Only active interfaces yield meaningful statistics.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-6">Control Panel</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleStart}
            disabled={status === "Running" || !selectedInterface}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all
              ${status === "Running" || !selectedInterface
                ? "bg-border/30 text-muted cursor-not-allowed"
                : "bg-accent text-white hover:bg-accent/90 shadow-sm"
              }`}
          >
            <Play className="h-4 w-4" /> Start Sniffing
          </button>
          <button
            onClick={handleStop}
            disabled={status === "Stopped"}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all
              ${status === "Stopped"
                ? "bg-border/30 text-muted cursor-not-allowed"
                : "bg-danger text-white hover:bg-danger/90 shadow-sm"
              }`}
          >
            <Square className="h-4 w-4" /> Stop Sniffing
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-border/30 text-foreground hover:bg-border/50 transition-all border border-border"
          >
            <RotateCcw className="h-4 w-4" /> Reset Stats
          </button>
        </div>

        {message && (
          <div className="mt-5 p-3 bg-accent/10 text-accent border border-accent/20 rounded-lg flex items-center gap-2 text-sm font-medium animate-[fadeIn_0.2s_ease-in]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {message}
          </div>
        )}
      </div>

      {/* System info */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">System Info</h2>
        <div className="grid grid-cols-2 gap-y-3 text-sm">
          <span className="text-muted">Current Status</span>
          <span className={`font-semibold ${status === "Running" ? "text-success" : "text-danger"}`}>{status}</span>

          <span className="text-muted">Capture Engine</span>
          <span className="font-medium">Python Scapy + Flask</span>

          <span className="text-muted">Data Retention</span>
          <span className="font-medium">In-Memory (Volatile)</span>

          <span className="text-muted">Polling Interval</span>
          <span className="font-medium">2 seconds</span>
        </div>
      </div>
    </div>
  );
}
