# WORK.md — Network Traffic Monitoring  Dashboard

## Complete User Workflow

This document explains the full workflow of the Network Traffic Monitoring System from a user's perspective — what each page does, how data flows between the frontend and backend, and how the user interacts with the system.

---

## Overview

The system is a **real-time network traffic analyzer** that captures live packets from your machine's network interfaces, processes them into meaningful statistics, and presents them through an interactive web dashboard. It has two main parts:

| Component | Technology | Role |
|-----------|------------|------|
| **Backend** | Python (Flask + Scapy) | Captures packets, computes statistics, serves REST APIs |
| **Frontend** | React + Chart.js + Tailwind CSS | Fetches data via polling, renders charts/tables/controls |

---

## How to Start the System

### Step 1 — Start the Backend
```bash
cd backend
python app.py
```
This launches a Flask server on `http://localhost:5000`. A background thread starts immediately that records time-series data points every 1 second. No packets are captured yet — the user must explicitly start monitoring.

### Step 2 — Start the Frontend
```bash
cd frontend
npm run dev
```
This launches the Vite dev server (usually `http://localhost:5173`). Open this URL in any browser.

### Step 3 — Begin Monitoring
1. Navigate to the **Settings** page using the sidebar
2. Select a network interface from the dropdown (e.g., `Wi-Fi`, `Ethernet`)
3. Click **Start Sniffing**
4. Navigate to **Dashboard** or any other page to see live data

> **Note:** On Windows, packet capture requires **Npcap** installed and the terminal must be run **as Administrator**.

---

## Page-by-Page Breakdown

### 1. Dashboard (`/`)

**Purpose:** At-a-glance overview of the entire monitoring session.

**What the user sees:**
- **4 Stat Cards** arranged in a responsive grid:
  - **Status** — Shows `Running` (green) or `Stopped` (red), plus the selected interface name
  - **Total Packets** — Cumulative count of every packet captured since monitoring started
  - **Total Bandwidth** — Sum of all packet sizes, auto-formatted (B → KB → MB → GB)
  - **Active Protocols** — Number of distinct protocol types seen (e.g., 3 if TCP, UDP, and ICMP are detected)
- **Protocol Distribution Chart** — A doughnut chart showing the relative proportion of each protocol (TCP vs UDP vs ICMP vs Other)

**Data source:** Polls `GET /api/summary` every 2 seconds.

**What the backend returns:**
```json
{
  "status": "Running",
  "total_packets": 14523,
  "total_bytes": 8742016,
  "protocol_summary": {"TCP": 9200, "UDP": 4100, "ICMP": 223},
  "interface": "Wi-Fi"
}
```

**User interaction:** This page is read-only. The user simply views the overview. To start/stop monitoring, they go to Settings.

---

### 2. Traffic Analysis (`/traffic`)

**Purpose:** Visualize network activity trends over time with real-time line charts.

**What the user sees:**
- **Packets Per Second (PPS) chart** — A blue area-filled line chart showing how many packets are captured each second, plotted over the last 60 seconds
- **Network Bandwidth (BPS) chart** — A green area-filled line chart showing bits per second flowing through the interface

Both charts update live with smooth curves (tension 0.4), no visible data points (clean look), and timestamps on the X-axis formatted as `HH:MM:SS`.

**Data source:** Polls `GET /api/traffic` every 2 seconds.

**What the backend returns:**
```json
[
  {"timestamp": 1710163200.5, "pps": 42.0, "bps": 267520.0},
  {"timestamp": 1710163201.5, "pps": 38.0, "bps": 243200.0},
  ...
]
```
This is a rolling window of the last 60 data points (1 per second). The backend's `tick()` method calculates packets-per-second and bits-per-second from the raw packet counts accumulated in each 1-second window, then appends to a `deque(maxlen=60)`.

**User interaction:** Read-only. The user watches the charts to identify traffic spikes, bandwidth bursts, or periods of inactivity. If the charts are flat at zero, no packets are being captured (check Settings).

---

### 3. Protocol Distribution (`/protocols`)

**Purpose:** Detailed breakdown of traffic by network protocol.

**What the user sees:**
- **Protocol Statistics Table** (left column):
  - Each row shows: colored dot indicator, protocol name (`TCP`, `UDP`, `ICMP`, `Other`), raw packet count, and percentage of total
  - Rows highlight on hover
- **Pie Chart** (right column):
  - Visual representation of the same data with color-coded segments
  - Legend on the right side with point-style indicators

**Data source:** Polls `GET /api/protocols` every 2 seconds.

**What the backend returns:**
```json
{
  "counts": {"TCP": 9200, "UDP": 4100, "ICMP": 223},
  "percentages": {"TCP": 68.01, "UDP": 30.33, "ICMP": 1.65}
}
```
The backend computes percentages from the raw `Counter` that tracks every packet's protocol layer.

**User interaction:** Read-only. The user uses this page to understand the composition of their network traffic — for example, a high percentage of UDP might indicate streaming or DNS activity, while heavy TCP suggests web browsing or file transfers.

---

### 4. Devices Monitor (`/devices`)

**Purpose:** Identify the most active IP addresses on the network.

**What the user sees:**
- **Top Source IPs table** (left column):
  - Ranked list (#1, #2, #3...) of the IP addresses that have *sent* the most packets
  - Each row shows: rank number, IP address in monospace font, packet count in a blue badge
- **Top Destination IPs table** (right column):
  - Same format but for IP addresses that have *received* the most packets

Both tables show the top 10 IPs (sorted by packet count, descending).

**Data source:** Polls `GET /api/devices` every 2 seconds.

**What the backend returns:**
```json
{
  "source_ips": {"192.168.1.5": 4200, "10.0.0.1": 2100, ...},
  "destination_ips": {"142.250.190.78": 3800, "192.168.1.1": 1900, ...}
}
```
The backend maintains two `Counter` objects (`src_ips` and `dst_ips`) and returns `.most_common(10)`.

**User interaction:** Read-only. The user uses this page to identify which devices on their network are generating the most traffic (source IPs) and which external servers they're communicating with most (destination IPs). Unfamiliar IPs could indicate unexpected network activity.

---

### 5. Settings (`/settings`)

**Purpose:** Control the monitoring engine and configure the capture interface.

**What the user sees:**
- **Network Interface** card:
  - Dropdown listing all available network interfaces on the machine (e.g., `Wi-Fi`, `Ethernet`, `Loopback Pseudo-Interface 1`)
  - Info note explaining that only active interfaces produce data
- **Control Panel** card with 3 buttons:
  - **Start Sniffing** (blue) — Begins packet capture on the selected interface. Disabled when already running or no interface selected.
  - **Stop Sniffing** (red) — Stops the capture. Disabled when already stopped.
  - **Reset Stats** (neutral) — Clears all accumulated data (packet counts, IP lists, protocol counters, time-series history) back to zero. Works whether monitoring is running or stopped.
  - A feedback toast appears after each action and auto-dismisses after 4 seconds
- **System Info** card:
  - Current status (Running/Stopped)
  - Capture engine type (Python Scapy + Flask)
  - Data retention method (In-Memory / Volatile — all data is lost when the backend restarts)
  - Frontend polling interval (2 seconds)

**Data sources:**
- On page load: `GET /api/summary` (to show current status) and `GET /api/interfaces` (to populate the dropdown)
- Start button: `POST /api/control/start` with `{"interface": "Wi-Fi"}`
- Stop button: `POST /api/control/stop`
- Reset button: `POST /api/control/reset`

**User interaction:** This is the **only page with write operations**. The user must visit this page first to start monitoring before any other page shows data.

---

## Shared Components

### Layout (`components/Layout.jsx`)
The persistent shell that wraps every page:
- **Sidebar** (left, 256px wide):
  - "NetGuard" logo with activity icon
  - 5 navigation links with icons — the active page is highlighted in blue
  - Responsive: collapses on mobile, toggleable via hamburger menu
  - Footer showing app version
- **Header** (top bar):
  - Current page title (dynamically updates based on route)
  - Dark/light mode toggle (Sun/Moon icon)
  - Notification bell with blue dot indicator
  - User avatar circle

### useTheme Hook (`hooks/useTheme.jsx`)
- Manages dark/light mode via React Context
- Persists the user's preference in `localStorage`
- Adds/removes CSS class (`dark` / `light`) on `<html>` element, which triggers the CSS variable overrides in `index.css`

### useInterval Hook (`hooks/useInterval.js`)
- Custom React hook that wraps `setInterval` in a ref-safe pattern
- Used by Dashboard, Traffic Analysis, Protocol Distribution, and Devices Monitor pages to poll the backend every 2000ms
- Automatically cleans up the interval on component unmount

---

## Backend Thread Architecture

The backend runs **3 threads** simultaneously:

| Thread | Purpose | Lifecycle |
|--------|---------|-----------|
| **Main thread** | Flask HTTP server handling API requests | Always running |
| **History updater** | Calls `stats.tick()` every 1 second to compute PPS/BPS and append to the time-series deque | Starts on app launch, runs forever |
| **Sniffer thread** | Runs `scapy.sniff()` on the selected interface, calls `stats.update()` per packet | Created when user clicks Start, dies when user clicks Stop |

All threads share the `TrafficStats` singleton object, which uses a `threading.Lock` for thread-safe reads and writes.

---

## API Reference

| Method | Endpoint | Purpose | Used By |
|--------|----------|---------|---------|
| `GET` | `/api/summary` | Overall status + totals | Dashboard, Settings |
| `GET` | `/api/traffic` | Time-series PPS/BPS (last 60s) | Traffic Analysis |
| `GET` | `/api/protocols` | Protocol counts + percentages | Protocol Distribution |
| `GET` | `/api/devices` | Top 10 source + destination IPs | Devices Monitor |
| `GET` | `/api/interfaces` | List available network interfaces | Settings |
| `POST` | `/api/control/start` | Start packet capture | Settings |
| `POST` | `/api/control/stop` | Stop packet capture | Settings |
| `POST` | `/api/control/reset` | Clear all statistics to zero | Settings |

---

## Project File Structure

```
Network_Analysis/
├── WORK.md                          ← This file
├── backend/
│   ├── app.py                       ← Flask server with API routes + history updater thread
│   └── packet_capture.py            ← Scapy sniffer engine + TrafficStats class
└── frontend/
    ├── index.html                   ← HTML entry point
    ├── vite.config.js               ← Vite + React + Tailwind CSS v4 plugins
    ├── package.json                 ← npm dependencies
    └── src/
        ├── main.jsx                 ← React DOM mount point
        ├── index.css                ← Tailwind @import + @theme color tokens + base styles
        ├── App.jsx                  ← Router + ThemeProvider wrapper
        ├── components/
        │   └── Layout.jsx           ← Sidebar + Header + page shell
        ├── hooks/
        │   ├── useInterval.js       ← Polling hook (setInterval with refs)
        │   └── useTheme.jsx         ← Dark/light mode context + localStorage persistence
        └── pages/
            ├── Dashboard.jsx        ← Stat cards + protocol doughnut chart
            ├── TrafficAnalysis.jsx  ← PPS + Bandwidth line charts
            ├── ProtocolDistribution.jsx ← Protocol table + pie chart
            ├── DevicesMonitor.jsx   ← Source IP + Destination IP tables
            └── Settings.jsx         ← Interface selector + start/stop/reset controls
```

---

## Typical User Session

1. **User starts both servers** (backend on :5000, frontend on :5173)
2. **Opens browser** → sees Dashboard with all zeros and "Stopped" status
3. **Navigates to Settings** → selects `Wi-Fi` from the dropdown → clicks **Start Sniffing**
4. **Goes back to Dashboard** → stat cards begin populating (total packets climbing, bandwidth accumulating, protocol chart filling in)
5. **Checks Traffic Analysis** → watches the real-time PPS and bandwidth line charts animate as new points arrive every 2 seconds
6. **Checks Protocol Distribution** → sees that 70% of traffic is TCP (web browsing), 28% UDP (DNS/streaming), 2% ICMP (pings)
7. **Checks Devices Monitor** → identifies that `192.168.1.5` (their own machine) is the top source, and `142.250.190.78` (Google) is the top destination
8. **Goes back to Settings** → clicks **Stop Sniffing** to end the capture session
9. **Optionally clicks Reset Stats** to clear all data before starting a new session
10. **Toggles dark/light mode** via the header icon at any time
