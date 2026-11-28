"use client";

import { createContext, useContext } from "react";

export type AuthUser = {
  userId: string;
  name: string;
  username: string;
  role: string;
  roleLabel?: string;
  roleColor?: string;
};

type AuthContextType = {
  user: AuthUser | null;
};

const AuthContext = createContext<AuthContextType>({ user: null });

export function AuthProvider({
  user,
  children,
}: {
  user: AuthUser | null;
  children: React.ReactNode;
}) {
  return (
    <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
