import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { QrCode, TriangleAlert } from "lucide-react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { login, rutePeran } from "@/services/authService";
import { useAuth } from "@/store/authStore";
import { S } from "@/constants/strings";

const FITUR = ["QR Code dinamis", "Validasi lokasi GPS", "Live photo"];

export default function D01Login() {
  const user = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({ username: "", password: "" });
  const [banner, setBanner] = useState("");
  const [memuat, setMemuat] = useState(false);

  if (user?.role === "dosen") return <Navigate to="/d" replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBanner("");
    const kosong = { username: username.trim() ? "" : S.errInputKosong, password: password.trim() ? "" : S.errInputKosong };
    setError(kosong);
    if (kosong.username || kosong.password) return;
    setMemuat(true);
    try {
      const u = await login(username, password);
      setUser(u);
      navigate(rutePeran(u), { replace: true });
    } catch (err) {
      setBanner(err instanceof Error ? err.message : S.errKredensial);
    } finally {
      setMemuat(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      <div className="hidden flex-1 flex-col justify-center bg-primary-600 p-16 text-white lg:flex xl:p-20">
        <span className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-white/15">
          <QrCode size={30} strokeWidth={2} />
        </span>
        <h1 className="mb-3 text-4xl font-bold">Sistem Absensi Real-Time</h1>
        <p className="mb-10 text-lg opacity-85">Kelola kehadiran kelas tanpa titip absen.</p>
        {FITUR.map((f) => (
          <div key={f} className="mb-3 max-w-sm rounded-2xl bg-white/15 px-5 py-4 font-semibold">{f}</div>
        ))}
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <form onSubmit={onSubmit} noValidate className="w-full max-w-[440px] rounded-card border border-neutral-300 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-neutral-900">Masuk sebagai dosen</h1>
          <p className="mt-1 mb-6 text-sm text-neutral-600">Masuk dengan akun kampus</p>

          {banner && (
            <div role="alert" className="mb-4 flex items-center gap-2 rounded-control bg-danger-bg px-3.5 py-3 text-sm text-danger">
              <TriangleAlert size={18} strokeWidth={2} /> {banner}
            </div>
          )}

          <div className="mb-4">
            <Input
              label="Username"
              placeholder="Masukkan username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error.username) setError((p) => ({ ...p, username: "" }));
              }}
              error={error.username}
              autoComplete="username"
            />
          </div>
          <div className="mb-2">
            <Input
              label="Password"
              type="password"
              placeholder="Masukkan password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error.password) setError((p) => ({ ...p, password: "" }));
              }}
              error={error.password}
              autoComplete="current-password"
            />
          </div>

          <Button type="submit" penuh disabled={memuat} className="mt-4">
            {memuat ? "Memproses..." : "Masuk"}
          </Button>

          <p className="mt-5 text-center text-xs text-neutral-600">Akun demo: budi / dosen123</p>
          <Link
            to="/"
            className="mt-4 flex min-h-11 items-center justify-center gap-1 rounded-control text-sm font-semibold text-primary-600 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            ← Kembali ke pilihan peran
          </Link>
        </form>
      </div>
    </div>
  );
}
