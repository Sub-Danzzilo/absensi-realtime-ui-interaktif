import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import MobileFrame from "@/components/layout/MobileFrame";
import DesktopShell from "@/components/layout/DesktopShell";
import Toast from "@/components/ui/Toast";
import DevPanel from "@/components/DevPanel";
import PenjagaQR from "@/components/PenjagaQR";
import Landing from "@/pages/Landing";
import M01Login from "@/pages/mobile/M01Login";
import M02Beranda from "@/pages/mobile/M02Beranda";
import M03CekSesi from "@/pages/mobile/M03CekSesi";
import M04ScanQR from "@/pages/mobile/M04ScanQR";
import M05LivePhoto from "@/pages/mobile/M05LivePhoto";
import M06Status from "@/pages/mobile/M06Status";
import M07Riwayat from "@/pages/mobile/M07Riwayat";
import M08Detail from "@/pages/mobile/M08Detail";
import D01Login from "@/pages/desktop/D01Login";
import D02Beranda from "@/pages/desktop/D02Beranda";
import D03BukaSesi from "@/pages/desktop/D03BukaSesi";
import D04SesiAktif from "@/pages/desktop/D04SesiAktif";
import D05Dasbor from "@/pages/desktop/D05Dasbor";
import D07Rekap from "@/pages/desktop/D07Rekap";
import { useAuth } from "@/store/authStore";

// Route guard: tanpa sesi login -> login peran; peran salah -> beranda perannya.
function GuardMahasiswa() {
  const user = useAuth((s) => s.user);
  if (!user) return <Navigate to="/m/login" replace />;
  if (user.role !== "mahasiswa") return <Navigate to="/d" replace />;
  return <Outlet />;
}

function GuardDosen() {
  const user = useAuth((s) => s.user);
  if (!user) return <Navigate to="/d/login" replace />;
  if (user.role !== "dosen") return <Navigate to="/m" replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/m/login" element={<M01Login />} />
        <Route element={<GuardMahasiswa />}>
          <Route path="/m" element={<MobileFrame />}>
            <Route index element={<M02Beranda />} />
            <Route path="absen" element={<M03CekSesi />} />
            <Route path="absen/qr" element={<M04ScanQR />} />
            <Route path="absen/foto" element={<M05LivePhoto />} />
            <Route path="absen/status/:hasil" element={<M06Status />} />
            <Route path="riwayat" element={<M07Riwayat />} />
            <Route path="riwayat/:id" element={<M08Detail />} />
          </Route>
        </Route>
        <Route path="/d/login" element={<D01Login />} />
        <Route element={<GuardDosen />}>
          <Route path="/d" element={<DesktopShell />}>
            <Route index element={<D02Beranda />} />
            <Route path="sesi/baru" element={<D03BukaSesi />} />
            <Route path="sesi/aktif" element={<D04SesiAktif />} />
            <Route path="dasbor" element={<D05Dasbor />} />
            <Route path="rekap" element={<D07Rekap />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
      <PenjagaQR />
      <DevPanel />
    </>
  );
}
