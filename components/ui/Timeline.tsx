'use client'

import { useState, ReactNode } from 'react'

export type TimelineItem = {
  id: string
  icon: ReactNode
  title: string
  timestamp?: string
  meta?: string
  payload?: string
}

type TimelineProps = {
  items: TimelineItem[]
  className?: string
}

export default function Timeline({ items, className = '' }: TimelineProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  return (
    <div className={className}>
      {items.map((item, i) => (
        <div key={item.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-border bg-white text-primary">
              {item.icon}
            </div>
            {i < items.length - 1 && <div className="mt-1 h-full w-px flex-1 bg-neutral-border" />}
          </div>
          <div className="flex-1 pb-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-gray-900">{item.title}</span>
              {item.timestamp && <span className="text-xs text-neutral-muted">{item.timestamp}</span>}
            </div>
            {item.meta && <p className="mt-0.5 text-sm text-neutral-muted">{item.meta}</p>}
            {item.payload && (
              <>
                <button
                  type="button"
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
                  className="mt-2 text-xs font-medium text-primary hover:underline"
                >
                  {expandedId === item.id ? 'Hide payload' : 'View payload'}
                </button>
                {expandedId === item.id && (
                  <pre className="mt-2 overflow-x-auto rounded-[12px] bg-gray-900 p-4 font-mono text-xs text-gray-300">
                    {item.payload}
                  </pre>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

