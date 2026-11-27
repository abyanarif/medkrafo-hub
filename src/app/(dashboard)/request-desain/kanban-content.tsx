"use client";

import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from "@hello-pangea/dnd";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CalendarDays, User as UserIcon } from "lucide-react";
import { useRole } from "@/lib/role-context";
import { updateDesignRequestStatus } from "@/actions/design-request";
import type { DesignRequestStatus } from "@/generated/prisma/client";

type User = {
  id: string;
  name: string;
  email: string;
  specialty: string | null;
};

type DesignRequest = {
  id: string;
  title: string;
  requesterName: string;
  requesterDept: string;
  format: string | null;
  brief: string;
  referenceUrl: string | null;
  resultUrl: string | null;
  status: DesignRequestStatus;
  revisionNotes: string | null;
  deadline: string;
  picId: string | null;
  createdAt: string;
  pic: User | null;
};

const columns: {
  id: DesignRequestStatus;
  label: string;
  color: string;
  bg: string;
}[] = [
  {
    id: "ANTREAN",
    label: "Antrean",
    color: "text-slate-700 dark:text-slate-300",
    bg: "bg-slate-100 dark:bg-slate-800/50",
  },
  {
    id: "DIKERJAKAN",
    label: "Dikerjakan",
    color: "text-blue-700 dark:text-blue-300",
    bg: "bg-blue-50 dark:bg-blue-900/20",
  },
  {
    id: "REVISI",
    label: "Revisi",
    color: "text-amber-700 dark:text-amber-300",
    bg: "bg-amber-50 dark:bg-amber-900/20",
  },
  {
    id: "SIAP_PUBLISH",
    label: "Siap Publish",
    color: "text-green-700 dark:text-green-300",
    bg: "bg-green-50 dark:bg-green-900/20",
  },
];

export default function KanbanContent({
  designRequests,
  users,
  onCardClick,
}: {
  designRequests: DesignRequest[];
  users: User[];
  onCardClick: (req: DesignRequest) => void;
}) {
  const { role } = useRole();
  const canDrag = role === "BPH" || role === "STAFF";

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId as DesignRequestStatus;
    const requestId = result.draggableId;
    const req = designRequests.find((r) => r.id === requestId);
    if (!req || req.status === newStatus) return;

    await updateDesignRequestStatus(requestId, {
      status: newStatus,
      picId: req.picId,
      revisionNotes: req.revisionNotes,
      resultUrl: req.resultUrl,
    });
  };

  const grouped = columns.map((col) => ({
    ...col,
    items: designRequests.filter((r) => r.status === col.id),
  }));

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {grouped.map((col) => (
          <div key={col.id} className={`rounded-lg p-3 ${col.bg}`}>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-sm font-semibold ${col.color}`}>
                {col.label}
              </h3>
              <Badge variant="secondary" className="text-xs">
                {col.items.length}
              </Badge>
            </div>
            <Droppable droppableId={col.id} isDropDisabled={!canDrag}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`min-h-[200px] space-y-2 rounded-md transition-colors ${
                    snapshot.isDraggingOver
                      ? "bg-primary/5 ring-2 ring-primary/20 ring-dashed"
                      : ""
                  }`}
                >
                  {col.items.map((req, index) => (
                    <Draggable
                      key={req.id}
                      draggableId={req.id}
                      index={index}
                      isDragDisabled={!canDrag}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          onClick={() => onCardClick(req)}
                        >
                          <Card
                            className={`cursor-pointer p-3 transition-shadow hover:shadow-md ${
                              snapshot.isDragging ? "shadow-lg rotate-2" : ""
                            }`}
                          >
                            <h4 className="text-sm font-medium line-clamp-2">
                              {req.title}
                            </h4>
                            <p className="text-xs text-muted-foreground mt-1">
                              {req.requesterName} &middot; {req.requesterDept}
                            </p>
                            <div className="flex items-center justify-between mt-2 gap-2">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <CalendarDays className="h-3 w-3" />
                                {new Date(req.deadline).toLocaleDateString(
                                  "id-ID",
                                  { day: "numeric", month: "short" }
                                )}
                              </div>
                              {req.pic && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <UserIcon className="h-3 w-3" />
                                  <span className="truncate max-w-[80px]">
                                    {req.pic.name}
                                  </span>
                                </div>
                              )}
                            </div>
                          </Card>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
}
