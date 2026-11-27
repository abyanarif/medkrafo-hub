"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

type AdminContextType = {
  isAdmin: boolean;
  setAdmin: (value: boolean) => void;
  refresh: () => void;
};

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  setAdmin: () => {},
  refresh: () => {},
});

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);

  const refresh = useCallback(() => {
    const has = document.cookie
      .split(";")
      .some((c) => c.trim().startsWith("admin-active="));
    setIsAdmin(has);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <AdminContext.Provider value={{ isAdmin, setAdmin: setIsAdmin, refresh }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
