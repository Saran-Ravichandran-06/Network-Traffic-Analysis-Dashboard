import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./hooks/useTheme";
import { Layout } from "./components/Layout";
import { Dashboard } from "./pages/Dashboard";
import { TrafficAnalysis } from "./pages/TrafficAnalysis";
import { ProtocolDistribution } from "./pages/ProtocolDistribution";
import { DevicesMonitor } from "./pages/DevicesMonitor";
import { Settings } from "./pages/Settings";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/traffic" element={<TrafficAnalysis />} />
            <Route path="/protocols" element={<ProtocolDistribution />} />
            <Route path="/devices" element={<DevicesMonitor />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Router>
    </ThemeProvider>
  );
}

export default App;
