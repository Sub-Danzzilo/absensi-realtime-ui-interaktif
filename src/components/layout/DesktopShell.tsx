import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

// Layout dosen: Sidebar 240px + area konten, target 1440x1024.
export default function DesktopShell() {
  return (
    <div className="flex min-h-screen bg-app-bg">
      <Sidebar />
      <main className="min-w-0 flex-1 p-6 lg:p-8 xl:p-10">
        <div className="mx-auto max-w-[1160px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
