import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AuthProvider } from "@/lib/auth-context";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <AuthProvider user={session}>
      <DashboardShell>{children}</DashboardShell>
    </AuthProvider>
  );
}
