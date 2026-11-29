"use client";

import { useState } from "react";
import { X, Info, AlertTriangle, AlertCircle } from "lucide-react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

type AnnouncementBanner = {
  id: string;
  title: string;
  message: string;
  type: "INFO" | "WARNING" | "URGENT";
};

const bannerStyles: Record<
  AnnouncementBanner["type"],
  { bg: string; icon: typeof Info }
> = {
  INFO: {
    bg: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300",
    icon: Info,
  },
  WARNING: {
    bg: "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300",
    icon: AlertTriangle,
  },
  URGENT: {
    bg: "bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300",
    icon: AlertCircle,
  },
};

export function DashboardShell({
  children,
  announcements = [],
}: {
  children: React.ReactNode;
  announcements?: AnnouncementBanner[];
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visible = announcements.filter((a) => !dismissed.has(a.id));

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {visible.length > 0 && (
            <div className="mb-4 space-y-2">
              {visible.map((a) => {
                const style = bannerStyles[a.type];
                const Icon = style.icon;
                return (
                  <div
                    key={a.id}
                    className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${style.bg}`}
                  >
                    <div className="mt-0.5 flex items-center gap-1.5 shrink-0">
                      {a.type === "URGENT" && (
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
                        </span>
                      )}
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{a.title}</p>
                      <p className="opacity-80">{a.message}</p>
                    </div>
                    <button
                      onClick={() =>
                        setDismissed((prev) => new Set(prev).add(a.id))
                      }
                      className="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
