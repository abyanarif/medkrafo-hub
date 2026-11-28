import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AuthProvider } from "@/lib/auth-context";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const roleData = await prisma.role.findUnique({
    where: { name: session.role },
    select: { label: true, color: true },
  });

  const user = {
    ...session,
    roleLabel: roleData?.label || session.role,
    roleColor: roleData?.color || undefined,
  };

  return (
    <AuthProvider user={user}>
      <DashboardShell>{children}</DashboardShell>
    </AuthProvider>
  );
}
