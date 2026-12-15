import { Check } from "lucide-react";

interface StepperProps {
  langkah: string[];
  aktif: number;
  gagal?: number | null;
}

export default function Stepper({ langkah, aktif, gagal = null }: StepperProps) {
  return (
    <div className="mx-0 rounded-card border border-neutral-300 bg-white px-2 py-3">
      <ol className="flex items-start justify-around">
        {langkah.map((nama, i) => {
          const selesai = i < aktif;
          const ini = i === aktif;
          const iniGagal = gagal === i;
          return (
            <li key={nama} className="flex flex-1 flex-col items-center gap-1" aria-current={ini ? "step" : undefined}>
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-semibold ${
                  iniGagal
                    ? "bg-danger text-white"
                    : selesai
                      ? "bg-success-bg text-success"
                      : ini
                        ? "bg-primary-600 text-white"
                        : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {selesai ? <Check size={16} strokeWidth={2.5} /> : i + 1}
              </span>
              <span className={`text-xs font-medium ${iniGagal ? "text-danger" : ini ? "text-primary-600" : "text-neutral-600"}`}>{nama}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
