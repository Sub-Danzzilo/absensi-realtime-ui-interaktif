import { useId, useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  bantuan?: string;
}

export default function Input({ label, error, bantuan, id, type = "text", className = "", ...rest }: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [tampil, setTampil] = useState(false);
  const adalahPassword = type === "password";
  const tipeAktual = adalahPassword && tampil ? "text" : type;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-neutral-900">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          {...rest}
          id={inputId}
          type={tipeAktual}
          aria-invalid={error ? true : undefined}
          className={`min-h-11 w-full rounded-control border bg-white px-3.5 py-2.5 pr-11 text-sm text-neutral-900 placeholder:text-neutral-600/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary-600 disabled:bg-neutral-100 ${error ? "border-danger" : "border-neutral-300"}`}
        />
        {adalahPassword && (
          <button
            type="button"
            onClick={() => setTampil((v) => !v)}
            aria-label={tampil ? "Sembunyikan password" : "Tampilkan password"}
            className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-control text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-primary-600"
          >
            {tampil ? <EyeOff size={20} strokeWidth={2} /> : <Eye size={20} strokeWidth={2} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
      {!error && bantuan && <p className="mt-1.5 text-xs text-neutral-600">{bantuan}</p>}
    </div>
  );
}
