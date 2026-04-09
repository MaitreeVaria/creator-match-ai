'use client'

export default function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-[12px] bg-gray-200 ${className}`}
      aria-hidden
    />
  )
}

export function SkeletonCard() {
  return (
    <div className="rounded-[16px] border border-neutral-border bg-white p-6 shadow-elevation">
      <Skeleton className="mb-4 h-5 w-32" />
      <Skeleton className="mb-2 h-4 w-full" />
      <Skeleton className="mb-2 h-4 w-4/5" />
      <Skeleton className="h-4 w-3/5" />
    </div>
  )
}

export function SkeletonChart() {
  return (
    <div className="rounded-[16px] border border-neutral-border bg-white p-6 shadow-elevation">
      <Skeleton className="mb-4 h-5 w-40" />
      <Skeleton className="h-[200px] w-full" />
    </div>
  )
}
