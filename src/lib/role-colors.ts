export const ROLE_COLOR_OPTIONS = [
  { value: "emerald", label: "Hijau" },
  { value: "blue", label: "Biru" },
  { value: "purple", label: "Ungu" },
  { value: "gray", label: "Abu-abu" },
  { value: "red", label: "Merah" },
  { value: "amber", label: "Kuning" },
  { value: "cyan", label: "Cyan" },
  { value: "pink", label: "Pink" },
  { value: "indigo", label: "Indigo" },
  { value: "teal", label: "Teal" },
] as const;

const colorClassMap: Record<string, string> = {
  emerald: "bg-emerald-600 text-white hover:bg-emerald-700",
  blue: "bg-blue-600 text-white hover:bg-blue-700",
  purple: "bg-purple-600 text-white hover:bg-purple-700",
  gray: "bg-gray-600 text-white hover:bg-gray-700",
  red: "bg-red-600 text-white hover:bg-red-700",
  amber: "bg-amber-600 text-white hover:bg-amber-700",
  cyan: "bg-cyan-600 text-white hover:bg-cyan-700",
  pink: "bg-pink-600 text-white hover:bg-pink-700",
  indigo: "bg-indigo-600 text-white hover:bg-indigo-700",
  teal: "bg-teal-600 text-white hover:bg-teal-700",
};

export function getRoleBadgeClass(color: string | null | undefined): string {
  return colorClassMap[color || ""] || colorClassMap.gray;
}
