import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface DialogProps {
  open: boolean;
  onClose?: () => void;
  judul?: string;
  children: ReactNode;
  lebar?: string;
}

export default function Dialog({ open, onClose, judul, children, lebar = "max-w-[440px]" }: DialogProps) {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-neutral-900/50 p-4" role="presentation">
      <div role="dialog" aria-modal="true" aria-label={judul} className={`w-full ${lebar} rounded-card bg-white p-8 text-center shadow-2xl`}>
        {judul && onClose && (
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-neutral-600">{judul}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="grid h-11 w-11 place-items-center rounded-control text-neutral-600 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              <X size={20} strokeWidth={2} />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
