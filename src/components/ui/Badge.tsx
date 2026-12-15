import type { StatusKehadiran } from "@/types";

type StatusBadge = StatusKehadiran | "Ditolak";

interface BadgeProps {
  status?: StatusBadge;
  label?: string;
  variasi?: "success" | "warning" | "neutral" | "danger" | "primary";
}

const GAYA: Record<string, { bg: string; dot: string }> = {
  Hadir: { bg: "bg-success-bg text-neutral-900", dot: "bg-success" },
  Terlambat: { bg: "bg-warning-bg text-neutral-900", dot: "bg-warning" },
  "Belum Hadir": { bg: "bg-neutral-100 text-neutral-900", dot: "bg-neutral-600" },
  Ditolak: { bg: "bg-danger-bg text-neutral-900", dot: "bg-danger" },
  success: { bg: "bg-success-bg text-neutral-900", dot: "bg-success" },
  warning: { bg: "bg-warning-bg text-neutral-900", dot: "bg-warning" },
  neutral: { bg: "bg-neutral-100 text-neutral-900", dot: "bg-neutral-600" },
  danger: { bg: "bg-danger-bg text-neutral-900", dot: "bg-danger" },
  primary: { bg: "bg-primary-100 text-primary-600", dot: "bg-primary-600" },
};

export default function Badge({ status, label, variasi }: BadgeProps) {
  const kunci = variasi ?? status ?? "neutral";
  const gaya = GAYA[kunci] ?? GAYA.neutral;
  const teks = label ?? status ?? "";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${gaya.bg}`}>
      <span className={`h-2 w-2 rounded-full ${gaya.dot}`} aria-hidden="true" />
      {teks}
    </span>
  );
}
