'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Task } from '@/types'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import { Plus, MoreVertical } from 'lucide-react'
import { TaskModal } from './TaskModal'
import { motion } from 'framer-motion'

const columns = [
  { id: 'pending', title: 'Por Hacer', color: 'bg-gray-100 dark:bg-gray-800' },
  { id: 'in_progress', title: 'En Progreso', color: 'bg-blue-100 dark:bg-blue-900/30' },
  { id: 'completed', title: 'Completado', color: 'bg-green-100 dark:bg-green-900/30' },
  { id: 'blocked', title: 'Bloqueado', color: 'bg-red-100 dark:bg-red-900/30' }
]

export function BoardView() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    const { data } = await supabase
      .from('tasks')
      .select('*, goals(title, section_id)')
      .order('order_index')
    
    if (data) setTasks(data)
    setLoading(false)
  }

  const handleDragEnd = async (result: any) => {
    if (!result.destination) return

    const { draggableId, destination } = result
    const newStatus = destination.droppableId

    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', draggableId)

    if (!error) {
      setTasks(tasks.map(task => 
        task.id === draggableId 
          ? { ...task, status: newStatus as Task['status'] }
          : task
      ))
    }
  }

  const getTasksByStatus = (status: string) => {
    return tasks.filter(task => task.status === status)
  }

  if (loading) {
    return <div className="text-center py-8">Cargando...</div>
  }

  return (
    <>
      <div className="mb-6 flex justify-between items-center">
        <h2 className="text-2xl font-bold">Tablero Kanban</h2>
        <button
          onClick={() => {
            setSelectedColumn(null)
            setShowTaskModal(true)
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
        >
          <Plus className="w-4 h-4" />
          Nueva Tarea
        </button>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {columns.map(column => (
            <div key={column.id} className="space-y-3">
              <div className={`${column.color} rounded-lg p-3 font-semibold flex justify-between items-center`}>
                <span>{column.title}</span>
                <span className="text-sm bg-white/50 dark:bg-black/20 px-2 py-1 rounded">
                  {getTasksByStatus(column.id).length}
                </span>
              </div>

              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-h-[500px] rounded-lg p-2 transition-colors ${
                      snapshot.isDraggingOver 
                        ? 'bg-gray-100 dark:bg-gray-800' 
                        : 'bg-gray-50 dark:bg-gray-900/50'
                    }`}
                  >
                    {getTasksByStatus(column.id).map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => (
                          <motion.div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`bg-white dark:bg-gray-800 rounded-lg p-3 mb-2 shadow-sm ${
                              snapshot.isDragging ? 'shadow-lg' : ''
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <h4 className="font-medium text-sm">{task.title}</h4>
                              <button className="text-gray-400 hover:text-gray-600">
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                            
                            {task.description && (
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                {task.description}
                              </p>
                            )}
                            
                            {task.deliverables && task.deliverables.length > 0 && (
                              <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                                <span>📋 {task.deliverables.length} entregables</span>
                              </div>
                            )}
                            
                            {task.deadline_specific && (
                              <div className="mt-2 text-xs text-gray-400 flex items-center gap-1">
                                <span>📅 {format(new Date(task.deadline_specific), 'dd MMM')}</span>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    
                    <button
                      onClick={() => {
                        setSelectedColumn(column.id)
                        setShowTaskModal(true)
                      }}
                      className="w-full mt-2 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm"
                    >
                      + Añadir tarea
                    </button>
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>

      <TaskModal
        isOpen={showTaskModal}
        onClose={() => setShowTaskModal(false)}
        initialStatus={selectedColumn || undefined}
        onTaskCreated={fetchTasks}
      />
    </>
  )
}

import { format } from 'date-fns'