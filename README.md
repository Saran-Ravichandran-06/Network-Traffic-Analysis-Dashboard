# Network Traffic Monitoring Dashboard

A real-time network packet analyzer with an interactive web dashboard. Captures live network traffic, computes statistics, and visualizes protocols, bandwidth, and device activity.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3, Flask, Scapy |
| **Frontend** | React 19, Vite, Chart.js, Tailwind CSS |

## Features

- **Real-time Packet Capture** — Sniff live packets from any network interface
- **Live Dashboards** — View network status, bandwidth, and packet rates with updated-every-2-second charts
- **Protocol Analysis** — Identify TCP, UDP, ICMP, and other protocols; see distribution percentages
- **Device Monitoring** — Track source/destination IP addresses and their traffic
- **Multiple Network Interfaces** — Choose which interface to monitor via the Settings page

## Project Structure

```
backend/
  ├── app.py              # Flask API server
  ├── packet_capture.py   # Scapy-based packet sniffer & stats
  └── nvenv/              # Python virtual environment (not committed)

frontend/
  ├── src/
  │   ├── App.jsx         # Router & layout
  │   ├── pages/          # Dashboard, TrafficAnalysis, ProtocolDistribution, DevicesMonitor, Settings
  │   ├── components/     # Reusable UI components
  │   └── hooks/          # Custom hooks (useInterval, useTheme)
  ├── package.json        # Dependencies
  └── vite.config.js      # Vite build config
```

## Quick Start

### Prerequisites
- **Windows:** Npcap driver installed, terminal run as Administrator
- **Backend:** Python 3.9+, pip
- **Frontend:** Node.js 16+, npm

### 1. Backend Setup
```bash
cd backend
python -m venv nvenv
nvenv\Scripts\activate         # Windows
pip install flask flask-cors scapy
python app.py
```
Runs on `http://localhost:5000`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

### 3. Start Monitoring
1. Open http://localhost:5173 in browser
2. Go to **Settings** page
3. Select a network interface
4. Click **Start Sniffing**
5. View live data on Dashboard, Traffic Analysis, or other pages

## API Endpoints

| Endpoint | Returns |
|----------|---------|
| `GET /api/summary` | Status, total packets, bandwidth, protocols, interface |
| `GET /api/traffic` | Last 60 seconds of packets-per-second and bits-per-second |
| `GET /api/protocols` | Protocol counts and percentages |
| `GET /api/devices` | Top source/destination IP addresses |
| `POST /api/start` | Start packet capture on selected interface |
| `POST /api/stop` | Stop packet capture |
| `GET /api/interfaces` | List available network interfaces |

## Pages

- **Dashboard** — Summary cards (status, total packets, bandwidth, active protocols) + protocol distribution chart
- **Traffic Analysis** — Real-time line charts for packets-per-second and network bandwidth
- **Protocol Distribution** — Detailed bar chart showing packet counts per protocol
- **Devices Monitor** — Top IPs by traffic (source and destination)
- **Settings** — Interface selection, start/stop monitoring, theme toggle

## Development Notes

- Backend runs a daemon thread that ticks every 1 second to calculate rolling metrics
- Frontend polls APIs every 2 seconds for fresh data
- Thread-safe data access via locks on the stats object
- Responsive design with Tailwind CSS and Chart.js for visualization
