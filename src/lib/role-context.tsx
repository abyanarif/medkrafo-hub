"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { Role } from "@/generated/prisma/client";

type RoleContextType = {
  role: Role;
  setRole: (role: Role) => void;
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("BPH");

  useEffect(() => {
    const stored = document.cookie
      .split("; ")
      .find((row) => row.startsWith("sim-role="))
      ?.split("=")[1];
    if (stored === "BPH" || stored === "STAFF" || stored === "PEMOHON") {
      setRoleState(stored);
    }
  }, []);

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
    document.cookie = `sim-role=${newRole};path=/;max-age=86400`;
  };

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) throw new Error("useRole must be used within RoleProvider");
  return context;
}
