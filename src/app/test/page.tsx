import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TestPage() {
  let dbStatus = "unknown";
  let dbError = "";
  let userCount = 0;

  try {
    userCount = await prisma.user.count();
    dbStatus = "connected";
  } catch (e) {
    dbStatus = "error";
    dbError = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
  }

  return (
    <div style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
        Medkrafo Hub - Diagnostic
      </h1>
      <ul style={{ lineHeight: 2 }}>
        <li>
          <strong>Node:</strong> {process.version}
        </li>
        <li>
          <strong>Platform:</strong> {process.platform}
        </li>
        <li>
          <strong>DB Status:</strong>{" "}
          <span style={{ color: dbStatus === "connected" ? "green" : "red" }}>
            {dbStatus}
          </span>
        </li>
        {dbStatus === "connected" && (
          <li>
            <strong>User count:</strong> {userCount}
          </li>
        )}
        {dbError && (
          <li>
            <strong>DB Error:</strong> {dbError}
          </li>
        )}
        <li>
          <strong>DATABASE_URL set:</strong>{" "}
          {process.env.DATABASE_URL ? "yes" : "no"}
        </li>
        <li>
          <strong>DIRECT_URL set:</strong>{" "}
          {process.env.DIRECT_URL ? "yes" : "no"}
        </li>
      </ul>
    </div>
  );
}
