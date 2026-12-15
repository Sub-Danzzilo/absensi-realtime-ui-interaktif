import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "./BottomNav";

// Bingkai 390px di tengah layar; BottomNav hanya di Beranda & Riwayat.
export default function MobileFrame() {
  const { pathname } = useLocation();
  const navTampil = pathname === "/m" || pathname === "/m/riwayat";
  return (
    <div className="flex min-h-screen justify-center bg-neutral-100">
      <div className={`relative min-h-screen w-full max-w-[390px] bg-app-bg ${navTampil ? "pb-20" : ""}`}>
        <Outlet />
        {navTampil && <BottomNav />}
      </div>
    </div>
  );
}
