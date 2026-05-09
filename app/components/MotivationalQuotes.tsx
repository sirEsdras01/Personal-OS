'use client'

import { useEffect, useState } from 'react'
import { Quote } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Quote {
  quote: string
  author: string
  category?: string
}

export function MotivationalQuotes() {
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchQuote()
    const interval = setInterval(fetchQuote, 3600000) // Cambiar cada hora
    return () => clearInterval(interval)
  }, [])

  const fetchQuote = async () => {
    try {
      const response = await fetch('/api/quotes')
      const data = await response.json()
      setCurrentQuote(data)
    } catch (error) {
      console.error('Error fetching quote:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading || !currentQuote) {
    return (
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
        <div className="animate-pulse">
          <div className="h-4 bg-white/20 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-white/20 rounded w-1/2"></div>
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentQuote.quote}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl p-6 text-white shadow-lg"
      >
        <Quote className="w-8 h-8 mb-3 opacity-50" />
        <p className="text-xl font-light italic leading-relaxed">
          "{currentQuote.quote}"
        </p>
        <p className="mt-3 text-sm opacity-75">
          — {currentQuote.author}
        </p>
      </motion.div>
    </AnimatePresence>
  )
}