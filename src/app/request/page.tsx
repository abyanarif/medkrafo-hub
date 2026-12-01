import { getDepartments } from "@/actions/departments";
import { PublicRequestClient } from "./request-client";

export const dynamic = "force-dynamic";
export default async function PublicRequestPage() {
  const departments = await getDepartments();
  return <PublicRequestClient departments={departments.map((d) => d.name)} />;
}
