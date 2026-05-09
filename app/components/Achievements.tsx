'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Trophy, Calendar, Award, TrendingUp } from 'lucide-react'
import { motion } from 'framer-motion'

interface Achievement {
  id: string
  title: string
  description: string
  achieved_date: string
  category: string
}

export function Achievements() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [stats, setStats] = useState({ total: 0, thisMonth: 0, streak: 0 })

  useEffect(() => {
    fetchAchievements()
  }, [])

  const fetchAchievements = async () => {
    const { data } = await supabase
      .from('achievements')
      .select('*')
      .order('achieved_date', { ascending: false })
      .limit(5)

    if (data) {
      setAchievements(data)
      calculateStats(data)
    }
  }

  const calculateStats = (data: Achievement[]) => {
    const now = new Date()
    const thisMonth = data.filter(a => {
      const date = new Date(a.achieved_date)
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    }).length

    setStats({
      total: data.length,
      thisMonth,
      streak: calculateStreak(data)
    })
  }

  const calculateStreak = (data: Achievement[]) => {
    if (data.length === 0) return 0
    let streak = 1
    const sorted = [...data].sort((a, b) => 
      new Date(b.achieved_date).getTime() - new Date(a.achieved_date).getTime()
    )
    
    for (let i = 0; i < sorted.length - 1; i++) {
      const current = new Date(sorted[i].achieved_date)
      const next = new Date(sorted[i + 1].achieved_date)
      const diffDays = Math.floor((current.getTime() - next.getTime()) / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) {
        streak++
      } else {
        break
      }
    }
    return streak
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl p-3 text-white text-center"
        >
          <Trophy className="w-6 h-6 mx-auto mb-1" />
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-xs opacity-90">Total Logros</div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl p-3 text-white text-center"
        >
          <Calendar className="w-6 h-6 mx-auto mb-1" />
          <div className="text-2xl font-bold">{stats.thisMonth}</div>
          <div className="text-xs opacity-90">Este Mes</div>
        </motion.div>

        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl p-3 text-white text-center"
        >
          <TrendingUp className="w-6 h-6 mx-auto mb-1" />
          <div className="text-2xl font-bold">{stats.streak}</div>
          <div className="text-xs opacity-90">Racha Actual</div>
        </motion.div>
      </div>

      {achievements.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400">Últimos Logros</h4>
          {achievements.map((achievement, idx) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg"
            >
              <Award className="w-8 h-8 text-yellow-500" />
              <div className="flex-1">
                <p className="text-sm font-medium">{achievement.title}</p>
                <p className="text-xs text-gray-500">{achievement.description}</p>
              </div>
              <span className="text-xs text-gray-400">
                {new Date(achievement.achieved_date).toLocaleDateString('es-ES')}
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}