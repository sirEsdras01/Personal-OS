'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Target, Heart, Brain, Trophy, Users } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  const [quote, setQuote] = useState({ quote: '', author: '' })

  useEffect(() => {
    fetchMotivationalQuote()
  }, [])

  const fetchMotivationalQuote = async () => {
    const response = await fetch('/api/quotes')
    const data = await response.json()
    setQuote(data)
  }

  const achievements = [
    { title: "Logros Destacados", count: 24, icon: Trophy },
    { title: "Metas Completadas", count: 156, icon: Target },
    { title: "Días de Consistencia", count: 892, icon: Heart },
  ]

  const admiredPeople = [
    { name: "Steve Jobs", role: "Innovador", quote: "Stay hungry, stay foolish" },
    { name: "Elon Musk", role: "Emprendedor", quote: "When something is important enough, you do it even if the odds are not in your favor" },
    { name: "Marie Curie", role: "Científica", quote: "Nothing in life is to be feared, it is only to be understood" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="notion-container py-12">
        {/* Header Motivacional */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 px-6 py-3 rounded-full shadow-md mb-6">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            <span className="text-sm font-medium">Cita del día</span>
          </div>
          <blockquote className="text-2xl md:text-3xl font-light italic max-w-3xl mx-auto">
            "{quote.quote}"
          </blockquote>
          <p className="mt-4 text-gray-600 dark:text-gray-400">— {quote.author}</p>
        </motion.div>

        {/* Estadísticas de Logros */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16"
        >
          {achievements.map((item, idx) => (
            <div key={idx} className="notion-card p-6 text-center">
              <item.icon className="w-12 h-12 mx-auto mb-4 text-blue-500" />
              <div className="text-3xl font-bold mb-2">{item.count}</div>
              <div className="text-gray-600 dark:text-gray-400">{item.title}</div>
            </div>
          ))}
        </motion.div>

        {/* Personas Admiradas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <h2 className="notion-h2 text-center mb-8">Personas que Admiro</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {admiredPeople.map((person, idx) => (
              <div key={idx} className="notion-card p-6">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl font-bold text-white">{person.name[0]}</span>
                </div>
                <h3 className="text-xl font-semibold text-center mb-2">{person.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-center mb-3">{person.role}</p>
                <p className="text-sm italic text-center">"{person.quote}"</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Botón para entrar al dashboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <Link href="/dashboard">
            <button className="bg-black dark:bg-white text-white dark:text-black px-8 py-4 rounded-full font-semibold hover:scale-105 transition-transform">
              Entrar a mi Dashboard Personal →
            </button>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}