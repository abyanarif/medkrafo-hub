"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRole } from "@/lib/role-context";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Plus, Kanban, List, Trash2, Eye } from "lucide-react";
import { RequestFormDialog } from "./request-form-dialog";
import { RequestDetailDialog } from "./request-detail-dialog";
import { deleteDesignRequest } from "@/actions/design-request";
import type { DesignRequestStatus } from "@/generated/prisma/client";

const KanbanContent = dynamic(() => import("./kanban-content"), { ssr: false });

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

const statusLabels: Record<DesignRequestStatus, string> = {
  ANTREAN: "Antrean",
  DIKERJAKAN: "Dikerjakan",
  REVISI: "Revisi",
  SIAP_PUBLISH: "Siap Publish",
};

const statusColors: Record<DesignRequestStatus, string> = {
  ANTREAN: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  DIKERJAKAN: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  REVISI: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  SIAP_PUBLISH: "bg-green-500/15 text-green-700 dark:text-green-300",
};

export function KanbanBoard({
  designRequests,
  users,
}: {
  designRequests: DesignRequest[];
  users: User[];
}) {
  const { role } = useRole();
  const [createOpen, setCreateOpen] = useState(false);
  const [detailRequest, setDetailRequest] = useState<DesignRequest | null>(
    null
  );

  const canCreate = role !== "PEMOHON" || role === "PEMOHON";
  const canDelete = role === "BPH";

  return (
    <>
      <Tabs defaultValue="kanban">
        <div className="flex items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="kanban">
              <Kanban className="h-4 w-4 mr-1" />
              Kanban
            </TabsTrigger>
            <TabsTrigger value="table">
              <List className="h-4 w-4 mr-1" />
              Tabel
            </TabsTrigger>
          </TabsList>
          {canCreate && (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              Tambah Request
            </Button>
          )}
        </div>

        <TabsContent value="kanban" className="mt-4">
          <KanbanContent
            designRequests={designRequests}
            users={users}
            onCardClick={setDetailRequest}
          />
        </TabsContent>

        <TabsContent value="table" className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Pemohon</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>PIC</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {designRequests.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="font-medium">{req.title}</TableCell>
                  <TableCell>
                    <div className="text-sm">{req.requesterName}</div>
                    <div className="text-xs text-muted-foreground">
                      {req.requesterDept}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[req.status]}>
                      {statusLabels[req.status]}
                    </Badge>
                  </TableCell>
                  <TableCell>{req.pic?.name ?? "-"}</TableCell>
                  <TableCell>
                    {new Date(req.deadline).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setDetailRequest(req)}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => deleteDesignRequest(req.id)}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {designRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    Belum ada request desain
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>

      <RequestFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      <RequestDetailDialog
        request={detailRequest}
        users={users}
        onClose={() => setDetailRequest(null)}
      />
    </>
  );
}
