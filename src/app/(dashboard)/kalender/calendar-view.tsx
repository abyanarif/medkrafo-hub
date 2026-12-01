"use client";

import { useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import formaTheme from "@fullcalendar/react/themes/forma";
import "@fullcalendar/react/skeleton.css";
import "@fullcalendar/react/themes/forma/theme.css";
import "@fullcalendar/react/themes/forma/palettes/blue.css";
import { format } from "date-fns";
import { toast } from "sonner";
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
import type { CalendarEventItem } from "./page";
import type { CalendarEvent } from "@prisma/client";

export default function CalendarView({
  events,
  onDateClick,
}: {
  events: CalendarEventItem[];
  onDateClick: (dateStr: string) => void;
}) {
  const [selected, setSelected] = useState<CalendarEventItem | null>(null);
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
    setSelected(info.event.extendedProps.raw as CalendarEventItem);
    setDetailOpen(true);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDateClick = (info: any) => {
    onDateClick(info.dateStr);
  };

  const handleDelete = async () => {
    if (!selected || selected.source === "JOBDESK") return;
    await deleteCalendarEvent(selected.id);
    setDetailOpen(false);
    setSelected(null);
    toast.success("Event berhasil dihapus");
  };

  const isJobdesk = selected?.source === "JOBDESK";

  const editData: CalendarEvent | undefined = selected && !isJobdesk
    ? {
        id: selected.id,
        title: selected.title,
        description: selected.description,
        startDate: new Date(selected.startDate),
        endDate: new Date(selected.endDate),
        scope: selected.scope,
        colorCode: selected.colorCode,
        createdAt: new Date(selected.createdAt),
        updatedAt: new Date(selected.updatedAt),
      }
    : undefined;

  return (
    <>
      <div className="rounded-lg border bg-card p-2 sm:p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, formaTheme]}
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
                <span className="font-medium">Sumber:</span>
                {isJobdesk ? (
                  <Badge variant="outline" className="bg-amber-500/15 text-amber-700 dark:text-amber-400">
                    Deadline Jobdesk
                  </Badge>
                ) : (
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
                )}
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
              {isJobdesk && (
                <p className="text-xs text-muted-foreground italic">
                  Event ini berasal dari deadline jobdesk. Kelola di halaman Jobdesk.
                </p>
              )}
            </div>
          )}
          <DialogFooter>
            {!isJobdesk && (
              <>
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
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      {editData && (
        <EventDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          editData={editData}
        />
      )}
    </>
  );
}
