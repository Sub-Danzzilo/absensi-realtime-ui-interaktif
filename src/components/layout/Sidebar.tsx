import { NavLink, useNavigate } from "react-router-dom";
import { BarChart3, CalendarDays, Home, LogOut, QrCode, Table2 } from "lucide-react";
import { useAuth } from "@/store/authStore";

const ITEM = "flex items-center gap-2.5 rounded-control px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary-600";
const AKTIF = "bg-primary-100 text-primary-600 font-semibold";

const MENU = [
  { to: "/d", label: "Beranda", ikon: Home, end: true },
  { to: "/d/sesi/baru", label: "Sesi Absensi", ikon: CalendarDays, end: false },
  { to: "/d/dasbor", label: "Dasbor", ikon: BarChart3, end: false },
  { to: "/d/rekap", label: "Rekapitulasi", ikon: Table2, end: false },
];

export default function Sidebar() {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  return (
    <aside className="flex w-60 shrink-0 flex-col gap-1 border-r border-neutral-300 bg-white p-4">
      <div className="mb-5 flex items-center gap-2 px-2 text-primary-600">
        <QrCode size={24} strokeWidth={2} />
        <h2 className="text-base leading-tight font-bold">Absensi<br />Real-Time</h2>
      </div>
      {MENU.map((m) => (
        <NavLink key={m.to} to={m.to} end={m.end} className={({ isActive }) => `${ITEM} ${isActive ? AKTIF : "text-neutral-600 hover:bg-neutral-100"}`}>
          <m.ikon size={20} strokeWidth={2} /> {m.label}
        </NavLink>
      ))}
      <div className="mt-auto px-2 pb-2 text-xs text-neutral-600">{user?.nama ?? "Dosen"}</div>
      <button
        type="button"
        onClick={() => {
          logout();
          navigate("/d/login");
        }}
        className={`${ITEM} text-neutral-600 hover:bg-neutral-100`}
      >
        <LogOut size={20} strokeWidth={2} /> Keluar
      </button>
    </aside>
  );
}
