"use client";

import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import { format } from "date-fns";
import { useRole } from "@/lib/role-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deleteCalendarEvent } from "@/actions/calendar";
import { EventDialog } from "./event-dialog";
import type { CalendarEvent } from "@/generated/prisma/client";

export default function CalendarView({
  events,
  onDateClick,
}: {
  events: CalendarEvent[];
  onDateClick: (dateStr: string) => void;
}) {
  const { role } = useRole();
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const fcEvents = events.map((e) => ({
    id: e.id,
    title: e.title,
    start: e.startDate,
    end: e.endDate,
    backgroundColor: e.colorCode || "#3b82f6",
    borderColor: e.colorCode || "#3b82f6",
    extendedProps: { raw: e },
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleEventClick = (info: any) => {
    setSelected(info.event.extendedProps.raw as CalendarEvent);
    setDetailOpen(true);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDateClick = (info: any) => {
    onDateClick(info.dateStr);
  };

  const handleDelete = async () => {
    if (!selected) return;
    await deleteCalendarEvent(selected.id);
    setDetailOpen(false);
    setSelected(null);
  };

  return (
    <>
      <div className="rounded-lg border bg-card p-2 sm:p-4 [&_.fc]:text-foreground [&_.fc-toolbar-title]:text-base [&_.fc-toolbar-title]:font-semibold [&_.fc-button]:!bg-primary [&_.fc-button]:!border-primary [&_.fc-button]:!text-primary-foreground [&_.fc-button]:!text-xs [&_.fc-button]:!px-2 [&_.fc-button]:!py-1 [&_.fc-button-active]:!bg-primary/80 [&_.fc-daygrid-day]:border-border [&_.fc-col-header-cell]:border-border [&_.fc-scrollgrid]:border-border [&_.fc-day-today]:!bg-primary/5 [&_.fc-timegrid-slot]:border-border">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          events={fcEvents}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          height="auto"
          locale="id"
        />
      </div>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              {selected.description && (
                <p className="text-muted-foreground">{selected.description}</p>
              )}
              <div className="flex items-center gap-2">
                <span className="font-medium">Waktu:</span>
                <span>
                  {format(new Date(selected.startDate), "dd MMM yyyy HH:mm")}
                  {" — "}
                  {format(new Date(selected.endDate), "dd MMM yyyy HH:mm")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">Scope:</span>
                <Badge
                  variant="outline"
                  className={
                    selected.scope === "MEDKRAFO"
                      ? "bg-blue-500/15 text-blue-700 dark:text-blue-400"
                      : "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400"
                  }
                >
                  {selected.scope === "MEDKRAFO"
                    ? "Kalender Medkrafo"
                    : "Kalender Departemen"}
                </Badge>
              </div>
              {selected.colorCode && (
                <div className="flex items-center gap-2">
                  <span className="font-medium">Warna:</span>
                  <div
                    className="h-5 w-5 rounded border"
                    style={{ backgroundColor: selected.colorCode }}
                  />
                  <span className="text-muted-foreground">
                    {selected.colorCode}
                  </span>
                </div>
              )}
            </div>
          )}
          {role === "BPH" && (
            <DialogFooter>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDetailOpen(false);
                  setEditOpen(true);
                }}
              >
                Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                Hapus
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      {selected && (
        <EventDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          editData={selected}
        />
      )}
    </>
  );
}
