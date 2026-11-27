"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="p-8 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold text-red-600">Runtime Error</h1>
      <div className="rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/30 p-4 space-y-2">
        <p className="font-mono text-sm break-all">
          <strong>Message:</strong> {error.message}
        </p>
        <p className="font-mono text-sm break-all">
          <strong>Name:</strong> {error.name}
        </p>
        {error.digest && (
          <p className="font-mono text-sm break-all">
            <strong>Digest:</strong> {error.digest}
          </p>
        )}
        <pre className="text-xs overflow-auto max-h-60 bg-black/10 dark:bg-white/10 p-2 rounded">
          {error.stack}
        </pre>
      </div>
      <button
        onClick={reset}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Coba Lagi
      </button>
    </div>
  );
}
