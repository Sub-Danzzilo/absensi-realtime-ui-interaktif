import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface EmptyStateProps {
  ikon: LucideIcon;
  judul: string;
  deskripsi?: string;
  aksi?: ReactNode;
}

export default function EmptyState({ ikon: Ikon, judul, deskripsi, aksi }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-card border border-dashed border-neutral-300 bg-white px-6 py-12 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-neutral-100 text-neutral-600">
        <Ikon size={26} strokeWidth={2} />
      </span>
      <h3 className="text-base font-semibold text-neutral-900">{judul}</h3>
      {deskripsi && <p className="max-w-xs text-sm text-neutral-600">{deskripsi}</p>}
      {aksi && <div className="mt-2">{aksi}</div>}
    </div>
  );
}
