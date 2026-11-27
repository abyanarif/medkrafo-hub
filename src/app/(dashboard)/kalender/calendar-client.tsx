"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRole } from "@/lib/role-context";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus } from "lucide-react";
import { EventDialog } from "./event-dialog";
import type { CalendarEvent } from "@/generated/prisma/client";

const CalendarView = dynamic(() => import("./calendar-view"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[600px] items-center justify-center text-muted-foreground">
      Memuat kalender...
    </div>
  ),
});

type ScopeFilter = "SEMUA" | "MEDKRAFO" | "DEPARTEMEN";

export function CalendarClient({ events }: { events: CalendarEvent[] }) {
  const { role } = useRole();
  const [filter, setFilter] = useState<ScopeFilter>("SEMUA");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [prefilledDate, setPrefilledDate] = useState<string | null>(null);

  const filtered =
    filter === "SEMUA"
      ? events
      : events.filter((e) => e.scope === filter);

  const handleDateClick = (dateStr: string) => {
    if (role !== "BPH") return;
    setPrefilledDate(dateStr);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kalender Terpadu</h1>
          <p className="text-sm text-muted-foreground">
            Kalender kerja Medkrafo & agenda besar departemen
          </p>
        </div>
        {role === "BPH" && (
          <Button size="sm" onClick={() => { setPrefilledDate(null); setDialogOpen(true); }}>
            <Plus className="mr-1.5 h-4 w-4" />
            Tambah Event
          </Button>
        )}
      </div>

      <Tabs
        defaultValue="SEMUA"
        onValueChange={(v) => setFilter(v as ScopeFilter)}
      >
        <TabsList>
          <TabsTrigger value="SEMUA">Semua</TabsTrigger>
          <TabsTrigger value="MEDKRAFO">Kalender Medkrafo</TabsTrigger>
          <TabsTrigger value="DEPARTEMEN">Kalender Departemen</TabsTrigger>
        </TabsList>
      </Tabs>

      <CalendarView events={filtered} onDateClick={handleDateClick} />

      <EventDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        prefilledDate={prefilledDate}
      />
    </div>
  );
}
