"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  alertCount?: number;
}

export function AppLayout({
  children,
  title,
  subtitle,
  alertCount,
}: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content - offset for sidebar */}
      <div className="lg:mr-64">
        <Header
          title={title}
          subtitle={subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          alertCount={alertCount}
        />
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
