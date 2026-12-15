import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";
type Ukuran = "L" | "M";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  ukuran?: Ukuran;
  penuh?: boolean;
}

const VARIAN: Record<Variant, string> = {
  primary: "bg-primary-600 text-white hover:bg-primary-500",
  secondary: "bg-white text-primary-600 border border-primary-600 hover:bg-primary-100",
  danger: "bg-danger text-white hover:opacity-90",
  ghost: "bg-transparent text-neutral-600 hover:bg-neutral-100",
};

const UKURAN: Record<Ukuran, string> = {
  L: "min-h-11 px-5 py-2.5 text-sm",
  M: "min-h-11 px-4 py-2 text-sm",
};

export default function Button({ variant = "primary", ukuran = "L", penuh, className = "", children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-600 disabled:border-neutral-300 ${VARIAN[variant]} ${UKURAN[ukuran]} ${penuh ? "w-full" : ""} ${className}`}
    >
      {children}
    </button>
  );
}
