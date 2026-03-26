import React, { useState, useEffect } from "react";
import axios from "axios";
import { useInterval } from "../hooks/useInterval";
import { Activity, Package, BarChart3 } from "lucide-react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

function StatCard({ title, value, icon: Icon, bgColor, textColor, subtitle }) {
  return (
    <div className="card flex items-center justify-between">
      <div>
        <h3 className="text-sm font-medium text-muted">{title}</h3>
        <p className="text-2xl font-bold mt-1">{value}</p>
        <p className="text-xs text-muted mt-1">{subtitle}</p>
      </div>
      <div className={`p-3 rounded-xl ${bgColor}`}>
        <Icon className={`h-6 w-6 ${textColor}`} />
      </div>
    </div>
  );
}

export function Dashboard() {
  const [data, setData] = useState({
    status: "Stopped",
    total_packets: 0,
    total_bytes: 0,
    protocol_summary: {},
    interface: null,
  });

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/summary");
      setData(response.data);
    } catch (err) {
      console.error("Error fetching summary:", err);
    }
  };

  useInterval(fetchData, 2000);
  useEffect(() => { fetchData(); }, []);

  const chartData = {
    labels: Object.keys(data.protocol_summary || {}),
    datasets: [{
      data: Object.values(data.protocol_summary || {}),
      backgroundColor: [
        "rgba(59, 130, 246, 0.8)",
        "rgba(16, 185, 129, 0.8)",
        "rgba(245, 158, 11, 0.8)",
        "rgba(239, 68, 68, 0.8)",
        "rgba(139, 92, 246, 0.8)",
      ],
      hoverOffset: 6,
      borderWidth: 0,
    }],
  };

  const chartOptions = {
    cutout: "72%",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: "#a1a1aa", usePointStyle: true, boxWidth: 8, padding: 16 },
      },
    },
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard
        title="Status"
        value={data.status}
        icon={Activity}
        bgColor={data.status === "Running" ? "bg-success/15" : "bg-danger/15"}
        textColor={data.status === "Running" ? "text-success" : "text-danger"}
        subtitle={data.interface || "No Interface Selected"}
      />
      <StatCard
        title="Total Packets"
        value={data.total_packets.toLocaleString()}
        icon={Package}
        bgColor="bg-accent/15"
        textColor="text-accent"
        subtitle="Cumulative"
      />
      <StatCard
        title="Total Bandwidth"
        value={formatBytes(data.total_bytes)}
        icon={BarChart3}
        bgColor="bg-purple/15"
        textColor="text-purple"
        subtitle="In/Out Total"
      />
      <StatCard
        title="Active Protocols"
        value={Object.keys(data.protocol_summary).length}
        icon={Activity}
        bgColor="bg-warning/15"
        textColor="text-warning"
        subtitle="Unique Types"
      />

      <div className="md:col-span-2 lg:col-span-2 card">
        <h3 className="font-semibold mb-4 text-lg">Protocol Distribution</h3>
        <div className="h-64 flex items-center justify-center">
          {Object.keys(data.protocol_summary).length > 0 ? (
            <Doughnut data={chartData} options={chartOptions} />
          ) : (
            <p className="text-muted text-sm">No data yet. Start monitoring to see stats.</p>
          )}
        </div>
      </div>
    </div>
  );
}
