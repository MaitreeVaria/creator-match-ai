'use client'

import { ReactNode } from 'react'

type MetricCardProps = {
  label: string
  value: string | number
  sub?: string
  icon?: ReactNode
  demo?: boolean
}

export default function MetricCard({ label, value, sub, icon, demo }: MetricCardProps) {
  return (
    <div className="rounded-[16px] border border-neutral-border bg-white p-4 shadow-elevation">
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-neutral-muted">{label}</span>
        {demo && (
          <span className="rounded px-1.5 py-0.5 text-[10px] font-medium text-neutral-muted bg-gray-100" title="Demo estimates">
            Demo
          </span>
        )}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        {icon && <span className="text-primary">{icon}</span>}
        <span className="font-mono text-xl font-semibold text-gray-900">{value}</span>
      </div>
      {sub && <p className="mt-1 text-xs text-neutral-muted">{sub}</p>}
    </div>
  )
}
