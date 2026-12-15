export default function Skeleton({ className = "h-16 w-full" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-card bg-neutral-100 ${className}`} />;
}
