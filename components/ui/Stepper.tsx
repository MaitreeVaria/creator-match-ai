'use client'

import { motion } from 'framer-motion'

const STEP_DURATION = 180

type StepperProps = {
  steps: string[]
  currentIndex: number
  className?: string
}

export default function Stepper({ steps, currentIndex, className = '' }: StepperProps) {
  return (
    <div className={`rounded-[16px] border border-neutral-border bg-white p-6 shadow-elevation ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Analysis in progress</span>
        <span className="text-sm font-medium text-primary">
          {steps[Math.min(currentIndex, steps.length - 1)]}
        </span>
      </div>
      <div className="flex gap-2">
        {steps.map((_, i) => (
          <div key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: currentIndex > i ? '100%' : '0%' }}
              transition={{ duration: 0.35 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-neutral-muted">
        {steps.map((label, i) => (
          <span key={label} className={currentIndex > i ? 'font-medium text-primary' : ''}>
            {label.replace('…', '')}
          </span>
        ))}
      </div>
    </div>
  )
}
