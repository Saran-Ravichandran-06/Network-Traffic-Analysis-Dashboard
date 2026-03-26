import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Activity, PieChart, Monitor, Settings, Bell, User, Sun, Moon, Menu } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

const navItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Traffic Analysis", path: "/traffic", icon: Activity },
  { name: "Protocol Distribution", path: "/protocols", icon: PieChart },
  { name: "Devices Monitor", path: "/devices", icon: Monitor },
  { name: "Settings", path: "/settings", icon: Settings },
];

export function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className={`min-h-screen bg-background text-foreground flex overflow-hidden ${theme}`}>
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r border-border
          transition-transform duration-300 transform
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
          lg:static lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-border gap-2">
            <div className="p-1.5 rounded-lg bg-accent/15">
              <Activity className="h-5 w-5 text-accent" />
            </div>
            <span className="font-bold text-lg tracking-tight">NetAlyzer</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200
                    ${isActive
                      ? "bg-accent/15 text-accent shadow-sm"
                      : "text-muted hover:text-foreground hover:bg-border/40"
                    }`}
                >
                  <item.icon className="h-[18px] w-[18px]" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="px-4 py-4 border-t border-border text-xs text-muted">
            Network Traffic Monitor v1.0
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-border/40 transition-colors lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-semibold">
              {navItems.find(n => n.path === location.pathname)?.name || "Network Analysis"}
            </h1>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-border/40 transition-colors"
              title="Toggle theme"
            >
              {theme === "light" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
