'use client'

type Tab = { id: string; label: string }

type TabsProps = {
  tabs: Tab[]
  activeId: string
  onChange: (id: string) => void
  className?: string
}

export default function Tabs({ tabs, activeId, onChange, className = '' }: TabsProps) {
  return (
    <div className={`flex gap-1 rounded-[12px] border border-neutral-border bg-neutral-subtle p-1 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={`rounded-[10px] px-4 py-2 text-sm font-medium transition-colors ${
            activeId === tab.id ? 'bg-white text-gray-900 shadow-elevation' : 'text-neutral-muted hover:text-gray-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
