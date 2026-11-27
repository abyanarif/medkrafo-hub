"use client";

function parseMarkdown(md: string): string {
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // headings
  html = html.replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold mt-4 mb-2">$1</h3>');
  html = html.replace(/^## (.+)$/gm, '<h2 class="text-lg font-semibold mt-6 mb-2">$1</h2>');
  html = html.replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-6 mb-3">$1</h1>');

  // bold & italic
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // checkboxes
  html = html.replace(
    /^- \[x\] (.+)$/gm,
    '<div class="flex items-center gap-2 my-0.5"><input type="checkbox" checked disabled class="accent-primary" /><span>$1</span></div>'
  );
  html = html.replace(
    /^- \[ \] (.+)$/gm,
    '<div class="flex items-center gap-2 my-0.5"><input type="checkbox" disabled /><span>$1</span></div>'
  );

  // tables
  html = html.replace(
    /^(\|.+\|)\n(\|[-| :]+\|)\n((?:\|.+\|\n?)+)/gm,
    (_match, header: string, _sep: string, body: string) => {
      const headers = header
        .split("|")
        .filter((c: string) => c.trim())
        .map((c: string) => `<th class="border border-border px-3 py-1.5 text-left font-medium bg-muted">${c.trim()}</th>`)
        .join("");
      const rows = body
        .trim()
        .split("\n")
        .map((row: string) => {
          const cells = row
            .split("|")
            .filter((c: string) => c.trim())
            .map((c: string) => `<td class="border border-border px-3 py-1.5">${c.trim()}</td>`)
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
      return `<table class="w-full border-collapse my-3 text-sm"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
    }
  );

  // ordered list
  html = html.replace(/^(\d+)\. (.+)$/gm, '<li class="ml-5 list-decimal my-0.5">$2</li>');

  // unordered list
  html = html.replace(/^- (.+)$/gm, '<li class="ml-5 list-disc my-0.5">$1</li>');

  // paragraphs (lines not already wrapped in tags)
  html = html
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("<")) return line;
      return `<p class="my-1">${line}</p>`;
    })
    .join("\n");

  return html;
}

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div
      className="prose prose-sm dark:prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
    />
  );
}
