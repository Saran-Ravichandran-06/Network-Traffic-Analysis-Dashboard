import React, { useState, useEffect } from "react";
import axios from "axios";
import { useInterval } from "../hooks/useInterval";
import { ArrowUpRight, ArrowDownLeft } from "lucide-react";

function IPTable({ title, icon: Icon, data }) {
  const entries = Object.entries(data);
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="h-5 w-5 text-accent" />
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-muted text-xs uppercase tracking-wider">
            <th className="py-3">#</th>
            <th className="py-3">IP Address</th>
            <th className="py-3 text-right">Packets</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(([ip, count], i) => (
            <tr key={ip} className="border-b border-border/50 hover:bg-border/20 transition-colors">
              <td className="py-3 text-muted text-sm">{i + 1}</td>
              <td className="py-3 font-mono text-sm font-medium">{ip}</td>
              <td className="py-3 text-right">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-accent/15 text-accent text-sm font-semibold">
                  {count.toLocaleString()}
                </span>
              </td>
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
  );
}

export function DevicesMonitor() {
  const [data, setData] = useState({ source_ips: {}, destination_ips: {} });

  const fetchData = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/devices");
      setData(response.data);
    } catch (err) {
      console.error("Error fetching devices:", err);
    }
  };

  useInterval(fetchData, 2000);
  useEffect(() => { fetchData(); }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <IPTable title="Top Source IPs" icon={ArrowUpRight} data={data.source_ips} />
      <IPTable title="Top Destination IPs" icon={ArrowDownLeft} data={data.destination_ips} />
    </div>
  );
}
