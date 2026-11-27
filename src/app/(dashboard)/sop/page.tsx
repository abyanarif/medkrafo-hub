import { getSopDocuments } from "@/actions/sop";
import { SopClient } from "./sop-client";

export const dynamic = "force-dynamic";
export default async function SopPage() {
  const documents = await getSopDocuments();
  return <SopClient documents={JSON.parse(JSON.stringify(documents))} />;
}
