import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ChevronLeft, QrCode, TriangleAlert } from "lucide-react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { login, rutePeran } from "@/services/authService";
import { useAuth } from "@/store/authStore";
import { S } from "@/constants/strings";

export default function M01Login() {
  const user = useAuth((s) => s.user);
  const setUser = useAuth((s) => s.setUser);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({ username: "", password: "" });
  const [banner, setBanner] = useState("");
  const [memuat, setMemuat] = useState(false);

  if (user?.role === "mahasiswa") return <Navigate to="/m" replace />;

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
    <div className="relative mx-auto flex min-h-screen w-full max-w-[390px] flex-col justify-center bg-white px-5 py-10">
      <Link
        to="/"
        className="absolute top-3 left-3 inline-flex min-h-11 items-center gap-1 rounded-control px-3 text-sm font-semibold text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        <ChevronLeft size={20} strokeWidth={2} /> Pilih peran
      </Link>
      <div className="mb-8 flex flex-col items-center text-center">
        <span className="mb-5 grid h-20 w-20 place-items-center rounded-2xl bg-primary-100 text-primary-600">
          <QrCode size={36} strokeWidth={2} />
        </span>
        <h1 className="text-2xl font-bold text-neutral-900">Absensi Real-Time</h1>
        <p className="mt-1 text-sm text-neutral-600">Masuk dengan akun kampus</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {banner && (
          <div role="alert" className="flex items-center gap-2 rounded-control bg-danger-bg px-3.5 py-3 text-sm text-danger">
            <TriangleAlert size={18} strokeWidth={2} /> {banner}
          </div>
        )}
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
        <Button type="submit" penuh disabled={memuat} className="mt-2">
          {memuat ? "Memproses..." : "Masuk"}
        </Button>
      </form>

      <p className="mt-8 text-center text-xs text-neutral-600">
        Akun demo: 25091397078 / mahasiswa123
      </p>
      <Link
        to="/"
        className="mt-3 flex min-h-11 items-center justify-center gap-1 rounded-control text-sm font-semibold text-primary-600 hover:underline focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        ← Kembali ke pilihan peran
      </Link>
    </div>
  );
}
