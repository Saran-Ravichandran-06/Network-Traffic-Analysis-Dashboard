import React, { useState, useEffect } from "react";
import axios from "axios";
import { useInterval } from "../hooks/useInterval";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export function TrafficAnalysis() {
  const [history, setHistory] = useState([]);

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/traffic");
      setHistory(response.data);
    } catch (err) {
      console.error("Error fetching traffic history:", err);
    }
  };

  useInterval(fetchData, 2000);
  useEffect(() => { fetchData(); }, []);

  const labels = history.map((h) =>
    new Date(h.timestamp * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
  );

  const makeOptions = (title) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: "#18181b",
        titleColor: "#f8fafc",
        bodyColor: "#a1a1aa",
        borderColor: "#27272a",
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: { color: "rgba(255,255,255,0.04)" },
        ticks: { color: "#71717a", maxTicksLimit: 10, font: { size: 11 } },
      },
      y: {
        grid: { color: "rgba(255,255,255,0.04)" },
        ticks: { color: "#71717a", font: { size: 11 } },
      },
    },
    elements: { point: { radius: 0, hoverRadius: 4 } },
  });

  const ppsData = {
    labels,
    datasets: [{
      label: "Packets/sec",
      data: history.map((h) => h.pps),
      borderColor: "#3b82f6",
      backgroundColor: "rgba(59, 130, 246, 0.08)",
      fill: true,
      tension: 0.4,
      borderWidth: 2,
    }],
  };

  const bpsData = {
    labels,
    datasets: [{
      label: "Bandwidth (bps)",
      data: history.map((h) => h.bps),
      borderColor: "#10b981",
      backgroundColor: "rgba(16, 185, 129, 0.08)",
      fill: true,
      tension: 0.4,
      borderWidth: 2,
    }],
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Packets Per Second</h2>
          <span className="text-xs text-muted">Real-time</span>
        </div>
        <div className="h-72">
          {history.length > 0
            ? <Line data={ppsData} options={makeOptions("PPS")} />
            : <div className="h-full flex items-center justify-center text-muted text-sm">Collecting data…</div>
          }
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Network Bandwidth</h2>
          <span className="text-xs text-muted">bits/sec</span>
        </div>
        <div className="h-72">
          {history.length > 0
            ? <Line data={bpsData} options={makeOptions("BPS")} />
            : <div className="h-full flex items-center justify-center text-muted text-sm">Collecting data…</div>
          }
        </div>
      </div>
    </div>
  );
}
