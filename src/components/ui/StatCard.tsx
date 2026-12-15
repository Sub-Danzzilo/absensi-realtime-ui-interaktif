interface StatCardProps {
  label: string;
  value: string | number;
  aksen?: "primary" | "success" | "warning" | "danger";
  keterangan?: string;
  className?: string;
}

const AKSEN: Record<string, string> = {
  primary: "text-primary-600",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

export default function StatCard({ label, value, aksen, keterangan, className = "" }: StatCardProps) {
  return (
    <div className={`rounded-card border border-neutral-300 bg-white p-4 sm:p-6 ${className}`}>
      <span className="block text-sm text-neutral-600">{label}</span>
      <b className={`mt-1 block text-3xl leading-tight font-bold ${aksen ? AKSEN[aksen] : "text-neutral-900"}`}>{value}</b>
      {keterangan && <span className="mt-1 block text-xs text-neutral-600">{keterangan}</span>}
    </div>
  );
}
