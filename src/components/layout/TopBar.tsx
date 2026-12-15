import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

interface TopBarProps {
  judul: string;
  kembaliKe?: string;
  kanan?: ReactNode;
}

export default function TopBar({ judul, kembaliKe, kanan }: TopBarProps) {
  return (
    <header className="flex min-h-14 items-center gap-2 border-b border-neutral-300 bg-white px-3 py-1">
      {kembaliKe && (
        <Link
          to={kembaliKe}
          aria-label="Kembali"
          className="grid h-11 w-11 place-items-center rounded-control text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-primary-600"
        >
          <ChevronLeft size={22} strokeWidth={2} />
        </Link>
      )}
      <h1 className="flex-1 text-base font-semibold text-neutral-900">{judul}</h1>
      {kanan}
    </header>
  );
}
