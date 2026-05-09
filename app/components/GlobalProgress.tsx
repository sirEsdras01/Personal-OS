'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { ProgressBar } from './ProgressBar'
import { Target, TrendingUp, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'
import { format, differenceInDays } from 'date-fns'

export function GlobalProgress() {
  const [progress, setProgress] = useState(0)
  const [stats, setStats] = useState({
    totalGoals: 0,
    completedGoals: 0,
    totalTasks: 0,
    completedTasks: 0,
    upcomingDeadlines: 0
  })

  useEffect(() => {
    fetchProgress()
  }, [])

  const fetchProgress = async () => {
    const [goalsRes, tasksRes] = await Promise.all([
      supabase.from('goals').select('*'),
      supabase.from('tasks').select('*')
    ])

    const goals = goalsRes.data || []
    const tasks = tasksRes.data || []

    const completedGoals = goals.filter(g => g.status === 'completed').length
    const completedTasks = tasks.filter(t => t.status === 'completed').length

    const upcomingDeadlines = tasks.filter(t => {
      if (!t.deadline_specific) return false
      const daysDiff = differenceInDays(new Date(t.deadline_specific), new Date())
      return daysDiff <= 7 && daysDiff >= 0 && t.status !== 'completed'
    }).length

    setStats({
      totalGoals: goals.length,
      completedGoals,
      totalTasks: tasks.length,
      completedTasks,
      upcomingDeadlines
    })

    const globalProgress = goals.length > 0 
      ? (completedGoals / goals.length) * 100 
      : 0
    setProgress(globalProgress)
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Progreso Global</h2>
        <Target className="w-6 h-6 opacity-75" />
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span>Completado</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <ProgressBar progress={progress} animated showPercentage={false} />
      </div>

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/20">
        <div className="text-center">
          <div className="text-2xl font-bold">{stats.completedGoals}/{stats.totalGoals}</div>
          <div className="text-xs opacity-75">Metas</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{stats.completedTasks}/{stats.totalTasks}</div>
          <div className="text-xs opacity-75">Tareas</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{stats.upcomingDeadlines}</div>
          <div className="text-xs opacity-75">Próximas</div>
        </div>
      </div>

      {stats.upcomingDeadlines > 0 && (
        <div className="mt-4 p-3 bg-white/10 rounded-lg flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">
            Tienes {stats.upcomingDeadlines} tarea{stats.upcomingDeadlines !== 1 ? 's' : ''} por vencer esta semana
          </span>
        </div>
      )}
    </motion.div>
  )
}