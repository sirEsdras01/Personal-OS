'use client'

import { useState } from 'react'
import { Goal, Task } from '@/types'
import { ProgressBar } from './ProgressBar'
import { Calendar, CheckCircle, Clock, ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { TaskModal } from './TaskModal'

interface GoalCardProps {
  goal: Goal
  tasks?: Task[]
  onUpdate: () => void
}

export function GoalCard({ goal, tasks = [], onUpdate }: GoalCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const completedTasks = tasks.filter(t => t.status === 'completed').length
  const taskProgress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : goal.progress

  const getPriorityColor = (priority: string) => {
    switch(priority) {
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      default: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    }
  }

  return (
    <>
      <div className="notion-card p-4 mb-3 hover:shadow-md transition-all">
        <div className="flex items-start justify-between">
          <div className="flex-1 cursor-pointer" onClick={() => setExpanded(!expanded)}>
            <div className="flex items-center gap-2 mb-2">
              {expanded ? 
                <ChevronDown className="w-4 h-4 text-gray-400" /> : 
                <ChevronRight className="w-4 h-4 text-gray-400" />
              }
              <h3 className="font-semibold text-lg">{goal.title}</h3>
              <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(goal.priority)}`}>
                {goal.priority}
              </span>
            </div>
            
            {goal.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 ml-6">
                {goal.description}
              </p>
            )}

            <div className="ml-6 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Progreso</span>
                <span className="font-medium">{Math.round(taskProgress)}%</span>
              </div>
              <ProgressBar progress={taskProgress} />
              
              {goal.target_date && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>Meta para: {format(new Date(goal.target_date), 'dd MMM yyyy', { locale: es })}</span>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowTaskModal(true)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {expanded && tasks.length > 0 && (
          <div className="mt-4 ml-6 space-y-2 border-l-2 border-gray-200 dark:border-gray-700 pl-4">
            {tasks.map(task => (
              <div key={task.id} className="flex items-center gap-2 text-sm">
                <CheckCircle className={`w-4 h-4 ${task.status === 'completed' ? 'text-green-500' : 'text-gray-400'}`} />
                <span className={task.status === 'completed' ? 'line-through text-gray-400' : ''}>
                  {task.title}
                </span>
                {task.deadline_specific && (
                  <div className="flex items-center gap-1 text-xs text-gray-500 ml-auto">
                    <Clock className="w-3 h-3" />
                    <span>{format(new Date(task.deadline_specific), 'dd MMM', { locale: es })}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        goalId={goal.id}
        onTaskCreated={onUpdate}
      />
    </>
  )
}