"use client";

import { useRole } from "@/lib/role-context";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Role } from "@/generated/prisma/client";

const roleLabels: Record<Role, string> = {
  BPH: "BPH (Admin)",
  STAFF: "Staff Medkrafo",
  PEMOHON: "Pemohon",
};

const roleColors: Record<Role, string> = {
  BPH: "bg-red-500/15 text-red-700 dark:text-red-400",
  STAFF: "bg-blue-500/15 text-blue-700 dark:text-blue-400",
  PEMOHON: "bg-green-500/15 text-green-700 dark:text-green-400",
};

export function RoleSwitcher() {
  const { role, setRole } = useRole();

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className={roleColors[role]}>
        {roleLabels[role]}
      </Badge>
      <Select value={role} onValueChange={(v) => setRole(v as Role)}>
        <SelectTrigger className="w-[140px] h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="BPH">BPH (Admin)</SelectItem>
          <SelectItem value="STAFF">Staff Medkrafo</SelectItem>
          <SelectItem value="PEMOHON">Pemohon</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
