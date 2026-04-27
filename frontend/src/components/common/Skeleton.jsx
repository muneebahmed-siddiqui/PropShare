function clipCorner(px = 12) {
  return `polygon(0 0, calc(100% - ${px}px) 0, 100% ${px}px, 100% 100%, ${px}px 100%, 0 calc(100% - ${px}px))`;
}

export default function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse ${className}`}
      style={{ background: "#0A1628", clipPath: clipCorner(8) }}
    />
  );
}

export function CardSkeleton() {
  return (
    <div style={{ background: "#080D1A", clipPath: clipCorner(14), overflow: "hidden", boxShadow: "0 0 0 1px rgba(0,245,255,0.1)" }}>
      <Skeleton className="h-[170px] w-full" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-[3px] w-full" />
      </div>
    </div>
  );
}
