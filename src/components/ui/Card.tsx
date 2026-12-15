import type { HTMLAttributes } from "react";

export default function Card({ className = "", children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={`rounded-card border border-neutral-300 bg-white p-6 ${className}`}>
      {children}
    </div>
  );
}
