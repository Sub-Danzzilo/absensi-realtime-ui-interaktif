import type { ButtonHTMLAttributes } from "react";

interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  aktif?: boolean;
}

export default function FilterChip({ aktif, className = "", children, ...rest }: FilterChipProps) {
  return (
    <button
      type="button"
      {...rest}
      aria-pressed={aktif}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 ${
        aktif ? "border-primary-600 bg-primary-100 text-primary-600" : "border-neutral-300 bg-white text-neutral-600 hover:bg-neutral-100"
      } ${className}`}
    >
      {children}
    </button>
  );
}
