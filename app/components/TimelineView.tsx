'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Task } from '@/types'
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { Calendar, Clock, CheckCircle } from 'lucide-react'
import { motion } from 'framer-motion'

export function TimelineView() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [selectedWeek, setSelectedWeek] = useState(new Date())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*, goals(title)')
      .not('deadline_specific', 'is', null)
      .order('deadline_specific')
    
    if (data) setTasks(data)
    setLoading(false)
  }

  const weekDays = eachDayOfInterval({
    start: startOfWeek(selectedWeek, { weekStartsOn: 1 }),
    end: endOfWeek(selectedWeek, { weekStartsOn: 1 })
  })

  const getTasksForDay = (day: Date) => {
    return tasks.filter(task => 
      task.deadline_specific && isSameDay(new Date(task.deadline_specific), day)
    )
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Línea de Tiempo</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedWeek(new Date(selectedWeek.setDate(selectedWeek.getDate() - 7)))}
            className="px-3 py-1 border rounded-lg hover:bg-gray-50"
          >
            ← Semana anterior
          </button>
          <button
            onClick={() => setSelectedWeek(new Date())}
            className="px-3 py-1 border rounded-lg hover:bg-gray-50"
          >
            Hoy
          </button>
          <button
            onClick={() => setSelectedWeek(new Date(selectedWeek.setDate(selectedWeek.getDate() + 7)))}
            className="px-3 py-1 border rounded-lg hover:bg-gray-50"
          >
            Siguiente semana →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3">
        {weekDays.map((day, idx) => {
          const dayTasks = getTasksForDay(day)
          const isToday = isSameDay(day, new Date())
          
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`min-h-[400px] rounded-xl ${
                isToday 
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500' 
                  : 'bg-gray-50 dark:bg-gray-800/50'
              }`}
            >
              <div className={`p-3 border-b text-center font-semibold ${
                isToday ? 'text-blue-600' : ''
              }`}>
                <div className="text-sm">{format(day, 'EEEE', { locale: es })}</div>
                <div className={`text-2xl ${isToday ? 'text-blue-600' : ''}`}>
                  {format(day, 'd', { locale: es })}
                </div>
              </div>
              
              <div className="p-2 space-y-2">
                {dayTasks.map(task => (
                  <div
                    key={task.id}
                    className={`p-2 rounded-lg text-sm cursor-pointer transition-all hover:scale-105 ${
                      task.status === 'completed'
                        ? 'bg-green-100 dark:bg-green-900/30 line-through opacity-60'
                        : 'bg-white dark:bg-gray-700 shadow-sm hover:shadow-md'
                    }`}
                  >
                    <p className="font-medium truncate">{task.title}</p>
                    {task.goals && (
                      <p className="text-xs text-gray-500 truncate">
                        {task.goals.title}
                      </p>
                    )}
                    {task.priority === 'urgent' && (
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3 text-red-500" />
                        <span className="text-xs text-red-500">Urgente</span>
                      </div>
                    )}
                  </div>
                ))}
                
                {dayTasks.length === 0 && (
                  <div className="text-center text-gray-400 text-sm py-8">
                    Sin tareas
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}