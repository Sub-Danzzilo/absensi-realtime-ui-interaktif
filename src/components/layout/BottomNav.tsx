import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { History, Home, LogOut, ScanLine, User } from "lucide-react";
import { useAuth } from "@/store/authStore";
import Dialog from "@/components/ui/Dialog";
import Button from "@/components/ui/Button";

const ITEM = "flex min-h-14 flex-col items-center justify-center gap-1 rounded-control px-3 text-xs font-medium transition-colors";
const AKTIF = "bg-primary-100 text-primary-600 font-semibold";

export default function BottomNav() {
  const [profil, setProfil] = useState(false);
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  return (
    <>
      <nav className="fixed bottom-0 left-1/2 z-30 flex w-full max-w-[390px] -translate-x-1/2 items-center justify-around border-t border-neutral-300 bg-white px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]" aria-label="Navigasi utama">
        <NavLink to="/m" end className={({ isActive }) => `${ITEM} ${isActive ? AKTIF : "text-neutral-600"}`}>
          <Home size={22} strokeWidth={2} /> Beranda
        </NavLink>
        <NavLink to="/m/absen" className={({ isActive }) => `${ITEM} ${isActive ? AKTIF : "text-neutral-600"}`}>
          <ScanLine size={22} strokeWidth={2} /> Absen
        </NavLink>
        <NavLink to="/m/riwayat" className={({ isActive }) => `${ITEM} ${isActive ? AKTIF : "text-neutral-600"}`}>
          <History size={22} strokeWidth={2} /> Riwayat
        </NavLink>
        <button type="button" onClick={() => setProfil(true)} className={`${ITEM} text-neutral-600`}>
          <User size={22} strokeWidth={2} /> Profil
        </button>
      </nav>

      <Dialog open={profil} onClose={() => setProfil(false)} judul="Profil">
        <div className="mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full bg-primary-100 text-primary-600">
          <User size={30} strokeWidth={2} />
        </div>
        <h2 className="text-lg font-semibold">{user?.nama}</h2>
        <p className="mb-6 text-sm text-neutral-600">NIM {user?.nim ?? "-"}</p>
        <Button
          variant="danger"
          penuh
          onClick={() => {
            logout();
            navigate("/m/login");
          }}
        >
          <LogOut size={18} strokeWidth={2} /> Keluar
        </Button>
      </Dialog>
    </>
  );
}
