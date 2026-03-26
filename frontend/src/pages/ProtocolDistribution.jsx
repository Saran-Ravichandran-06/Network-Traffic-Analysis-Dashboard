import React, { useState, useEffect } from "react";
import axios from "axios";
import { useInterval } from "../hooks/useInterval";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#64748b",
];

export function ProtocolDistribution() {
  const [data, setData] = useState({ counts: {}, percentages: {} });

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/protocols");
      setData(response.data);
    } catch (err) {
      console.error("Error fetching protocols:", err);
    }
  };

  useInterval(fetchData, 2000);
  useEffect(() => { fetchData(); }, []);

  const chartData = {
    labels: Object.keys(data.counts),
    datasets: [{
      label: "Packets",
      data: Object.values(data.counts),
      backgroundColor: COLORS.slice(0, Object.keys(data.counts).length),
      borderWidth: 0,
      hoverOffset: 8,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: { color: "#a1a1aa", padding: 20, usePointStyle: true, boxWidth: 10 },
      },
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
  };

  const entries = Object.entries(data.counts);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Table */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Protocol Statistics</h2>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-muted text-xs uppercase tracking-wider">
              <th className="py-3">Protocol</th>
              <th className="py-3">Count</th>
              <th className="py-3">Percentage</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(([proto, count], i) => (
              <tr key={proto} className="border-b border-border/50 hover:bg-border/20 transition-colors">
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i] || "#64748b" }}></span>
                    <span className="font-medium">{proto}</span>
                  </div>
                </td>
                <td className="py-3 font-mono text-sm">{count.toLocaleString()}</td>
                <td className="py-3 font-mono text-sm">{data.percentages[proto]}%</td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan="3" className="py-8 text-center text-muted text-sm">No data available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Chart */}
      <div className="card flex flex-col">
        <h2 className="text-lg font-semibold mb-4">Visual Breakdown</h2>
        <div className="flex-1 flex items-center justify-center min-h-[300px]">
          {entries.length > 0 ? (
            <Pie data={chartData} options={options} />
          ) : (
            <p className="text-muted text-sm">Start monitoring to see the chart.</p>
          )}
        </div>
      </div>
    </div>
  );
}
