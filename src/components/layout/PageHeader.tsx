import type { ReactNode } from "react";
import { User } from "lucide-react";
import { useAuth } from "@/store/authStore";

interface PageHeaderProps {
  judul: string;
  subjudul?: string;
  aksi?: ReactNode;
}

export default function PageHeader({ judul, subjudul, aksi }: PageHeaderProps) {
  const user = useAuth((s) => s.user);
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">{judul}</h1>
        {subjudul && <p className="text-sm text-neutral-600">{subjudul}</p>}
      </div>
      <div className="flex items-center gap-4">
        {aksi}
        <div className="flex items-center gap-2.5 leading-tight">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-100 text-primary-600">
            <User size={22} strokeWidth={2} />
          </span>
          <div className="text-sm font-semibold">
            {user?.nama ?? "Dr. Budi Santoso, M.Kom"}
            <span className="block text-xs font-normal text-neutral-600">Dosen</span>
          </div>
        </div>
      </div>
    </header>
  );
}
