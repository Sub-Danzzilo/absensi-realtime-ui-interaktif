import { User } from "lucide-react";

interface FotoPlaceholderProps {
  fotoDataUrl?: string | null;
  label?: string;
  className?: string;
  gelap?: boolean;
}

// Foto hasil mock = string "placeholder"; foto asli = data URL.
export default function FotoPlaceholder({ fotoDataUrl, label = "Hasil foto placeholder", className = "", gelap = false }: FotoPlaceholderProps) {
  const adaFoto = Boolean(fotoDataUrl) && fotoDataUrl !== "placeholder";
  if (adaFoto) {
    return <img src={fotoDataUrl ?? ""} alt="Foto bukti absensi" className={`rounded-control object-cover ${className}`} />;
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-2 rounded-control ${gelap ? "bg-neutral-600 text-white" : "bg-neutral-600 text-white"} ${className}`}>
      <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-neutral-600">
        <User size={24} strokeWidth={2} />
      </span>
      <span className="text-xs">{label}</span>
    </div>
  );
}
