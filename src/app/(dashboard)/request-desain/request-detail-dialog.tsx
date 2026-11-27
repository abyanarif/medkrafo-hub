"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CalendarDays,
  User as UserIcon,
  FileText,
  ExternalLink,
} from "lucide-react";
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

export function RequestDetailDialog({
  request,
  users,
  onClose,
}: {
  request: DesignRequest | null;
  users: User[];
  onClose: () => void;
}) {
  const { role } = useRole();
  const [isPending, startTransition] = useTransition();
  const [picId, setPicId] = useState<string>("");
  const [revisionNotes, setRevisionNotes] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [status, setStatus] = useState<DesignRequestStatus>("ANTREAN");

  const canEdit = role === "BPH" || role === "STAFF";

  const handleOpen = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleEditInit = () => {
    if (request) {
      setPicId(request.picId ?? "");
      setRevisionNotes(request.revisionNotes ?? "");
      setResultUrl(request.resultUrl ?? "");
      setStatus(request.status);
    }
  };

  const handleSave = () => {
    if (!request) return;
    startTransition(async () => {
      await updateDesignRequestStatus(request.id, {
        status,
        picId: picId || null,
        revisionNotes: revisionNotes || null,
        resultUrl: resultUrl || null,
      });
      onClose();
    });
  };

  if (!request) return null;

  return (
    <Dialog open={!!request} onOpenChange={handleOpen}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-8">{request.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className={statusColors[request.status]}>
              {statusLabels[request.status]}
            </Badge>
            {request.format && (
              <Badge variant="secondary">{request.format}</Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Pemohon</p>
              <p className="font-medium">{request.requesterName}</p>
              <p className="text-xs text-muted-foreground">
                {request.requesterDept}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground flex items-center gap-1">
                <CalendarDays className="h-3 w-3" /> Deadline
              </p>
              <p className="font-medium">
                {new Date(request.deadline).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground flex items-center gap-1">
                <UserIcon className="h-3 w-3" /> PIC
              </p>
              <p className="font-medium">{request.pic?.name ?? "Belum ditentukan"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Tanggal Masuk</p>
              <p className="font-medium">
                {new Date(request.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-sm font-medium flex items-center gap-1 mb-1">
              <FileText className="h-3 w-3" /> Brief
            </p>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {request.brief}
            </p>
          </div>

          {request.referenceUrl && (
            <div>
              <p className="text-sm font-medium mb-1">Referensi</p>
              <a
                href={request.referenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                <ExternalLink className="h-3 w-3" />
                {request.referenceUrl}
              </a>
            </div>
          )}

          {request.revisionNotes && (
            <div>
              <p className="text-sm font-medium text-amber-600 dark:text-amber-400 mb-1">
                Catatan Revisi
              </p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                {request.revisionNotes}
              </p>
            </div>
          )}

          {request.resultUrl && (
            <div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">
                Hasil Desain
              </p>
              <a
                href={request.resultUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline flex items-center gap-1"
              >
                <ExternalLink className="h-3 w-3" />
                {request.resultUrl}
              </a>
            </div>
          )}

          {canEdit && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Update Status</h4>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Status</Label>
                    <Select
                      defaultValue={request.status}
                      onValueChange={(v) => {
                        setStatus(v as DesignRequestStatus);
                        handleEditInit();
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ANTREAN">Antrean</SelectItem>
                        <SelectItem value="DIKERJAKAN">Dikerjakan</SelectItem>
                        <SelectItem value="REVISI">Revisi</SelectItem>
                        <SelectItem value="SIAP_PUBLISH">
                          Siap Publish
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">PIC</Label>
                    <Select
                      defaultValue={request.picId ?? ""}
                      onValueChange={(v) => {
                        setPicId(v ?? "");
                        handleEditInit();
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih PIC" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((u) => (
                          <SelectItem key={u.id} value={u.id}>
                            {u.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Catatan Revisi</Label>
                  <Textarea
                    defaultValue={request.revisionNotes ?? ""}
                    onChange={(e) => {
                      setRevisionNotes(e.target.value);
                      handleEditInit();
                    }}
                    placeholder="Tulis catatan revisi..."
                    rows={2}
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Link Hasil Desain</Label>
                  <Input
                    defaultValue={request.resultUrl ?? ""}
                    onChange={(e) => {
                      setResultUrl(e.target.value);
                      handleEditInit();
                    }}
                    placeholder="https://drive.google.com/..."
                  />
                </div>

                <Button
                  onClick={handleSave}
                  disabled={isPending}
                  className="w-full"
                >
                  {isPending ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
