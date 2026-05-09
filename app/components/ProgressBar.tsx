'use client'

import { useEffect, useState } from 'react'

interface ProgressBarProps {
  progress: number
  animated?: boolean
  showPercentage?: boolean
}

export function ProgressBar({ progress, animated = true, showPercentage = false }: ProgressBarProps) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (animated) {
      const timeout = setTimeout(() => setWidth(progress), 100)
      return () => clearTimeout(timeout)
    } else {
      setWidth(progress)
    }
  }, [progress, animated])

  return (
    <div className="space-y-1">
      <div className="progress-bar">
        <div 
          className="progress-fill"
          style={{ width: `${width}%` }}
        />
      </div>
      {showPercentage && (
        <div className="text-right text-sm text-gray-600 dark:text-gray-400">
          {Math.round(progress)}%
        </div>
      )}
    </div>
  )
}