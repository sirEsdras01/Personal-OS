'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Task } from '@/types'
import { Search, Filter, ChevronDown, CheckCircle, Circle, Clock, Calendar, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { motion, AnimatePresence } from 'framer-motion'

export function AllTasksView() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    filterTasks()
  }, [tasks, searchTerm, statusFilter, priorityFilter])

  const fetchTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*, goals(title, section_id, sections(name))')
      .order('deadline_specific', { ascending: true, nullsFirst: false })
    
    if (data) {
      setTasks(data)
      setFilteredTasks(data)
    }
    setLoading(false)
  }

  const filterTasks = () => {
    let filtered = [...tasks]

    if (searchTerm) {
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(task => task.status === statusFilter)
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(task => task.priority === priorityFilter)
    }

    setFilteredTasks(filtered)
  }

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed'
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', taskId)

    if (!error) {
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status: newStatus as Task['status'] } : task
      ))
    }
  }

  const getPriorityBadge = (priority: string) => {
    const config = {
      low: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300', label: 'Baja' },
      medium: { color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300', label: 'Media' },
      high: { color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300', label: 'Alta' },
      urgent: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300', label: 'Urgente' }
    }
    return config[priority as keyof typeof config] || config.medium
  }

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300', icon: Circle, label: 'Pendiente' },
      in_progress: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300', icon: Clock, label: 'En Progreso' },
      completed: { color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300', icon: CheckCircle, label: 'Completado' },
      blocked: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300', icon: AlertCircle, label: 'Bloqueado' }
    }
    return config[status as keyof typeof config] || config.pending
  }

  if (loading) {
    return <div className="text-center py-8">Cargando tareas...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Todas las Tareas</h2>
        <div className="text-sm text-gray-500">
          {filteredTasks.length} tarea{filteredTasks.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar tareas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendiente</option>
            <option value="in_progress">En Progreso</option>
            <option value="completed">Completado</option>
            <option value="blocked">Bloqueado</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
          >
            <option value="all">Todas las prioridades</option>
            <option value="urgent">Urgente</option>
            <option value="high">Alta</option>
            <option value="medium">Media</option>
            <option value="low">Baja</option>
          </select>
        </div>
      </div>

      {/* Lista de tareas */}
      <div className="space-y-2">
        <AnimatePresence>
          {filteredTasks.map((task, idx) => {
            const StatusIcon = getStatusBadge(task.status).icon
            const priorityBadge = getPriorityBadge(task.priority)
            
            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: idx * 0.03 }}
                className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTaskStatus(task.id, task.status)}
                    className="mt-0.5"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
                        {task.title}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${priorityBadge.color}`}>
                        {priorityBadge.label}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${getStatusBadge(task.status).color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {getStatusBadge(task.status).label}
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      {task.goals && (
                        <span className="flex items-center gap-1">
                          🎯 {task.goals.title}
                        </span>
                      )}
                      
                      {task.deadline_specific && (
                        <span className={`flex items-center gap-1 ${
                          new Date(task.deadline_specific) < new Date() && task.status !== 'completed'
                            ? 'text-red-500'
                            : ''
                        }`}>
                          <Calendar className="w-3 h-3" />
                          {format(new Date(task.deadline_specific), 'dd MMM yyyy', { locale: es })}
                        </span>
                      )}

                      {task.deliverables && task.deliverables.length > 0 && (
                        <span className="flex items-center gap-1">
                          📋 {task.deliverables.filter(d => d.completed).length}/{task.deliverables.length} entregables
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {filteredTasks.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No se encontraron tareas
          </div>
        )}
      </div>
    </div>
  )
}