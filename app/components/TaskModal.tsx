'use client'

import { useState } from 'react'
import { Dialog } from '@headlessui/react'
import { X, Plus, Trash2, Upload } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  goalId?: string
  sectionId?: string
  onTaskCreated: () => void
}

export function TaskModal({ isOpen, onClose, goalId, sectionId, onTaskCreated }: TaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadlineType, setDeadlineType] = useState<'range' | 'specific'>('specific')
  const [deadlineStart, setDeadlineStart] = useState('')
  const [deadlineEnd, setDeadlineEnd] = useState('')
  const [deadlineSpecific, setDeadlineSpecific] = useState('')
  const [deliverables, setDeliverables] = useState<{ id: string; name: string; completed: boolean }[]>([])
  const [newDeliverable, setNewDeliverable] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium')
  const [uploading, setUploading] = useState(false)

  const handleAddDeliverable = () => {
    if (newDeliverable.trim()) {
      setDeliverables([
        ...deliverables,
        { id: Date.now().toString(), name: newDeliverable, completed: false }
      ])
      setNewDeliverable('')
    }
  }

  const handleRemoveDeliverable = (id: string) => {
    setDeliverables(deliverables.filter(d => d.id !== id))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const taskData = {
      title,
      description,
      goal_id: goalId,
      section_id: sectionId,
      deadline_type: deadlineType,
      priority,
      deliverables: JSON.stringify(deliverables),
      ...(deadlineType === 'range' ? {
        deadline_start: deadlineStart,
        deadline_end: deadlineEnd
      } : {
        deadline_specific: deadlineSpecific
      })
    }

    const { error } = await supabase
      .from('tasks')
      .insert(taskData)

    if (error) {
      toast.error('Error al crear la tarea')
      console.error(error)
    } else {
      toast.success('Tarea creada exitosamente')
      onTaskCreated()
      onClose()
      resetForm()
    }
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setDeliverables([])
    setDeadlineStart('')
    setDeadlineEnd('')
    setDeadlineSpecific('')
    setPriority('medium')
  }

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-2xl w-full bg-white dark:bg-gray-900 rounded-xl shadow-xl">
          <div className="flex justify-between items-center p-6 border-b dark:border-gray-800">
            <Dialog.Title className="text-xl font-semibold">
              Crear Nueva Tarea
            </Dialog.Title>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Título */}
            <div>
              <label className="block text-sm font-medium mb-2">Título *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                placeholder="Nombre de la tarea"
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-medium mb-2">Descripción</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                placeholder="Describe la tarea..."
              />
            </div>

            {/* Fechas */}
            <div>
              <label className="block text-sm font-medium mb-2">Tipo de Fecha</label>
              <div className="flex gap-4 mb-3">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="specific"
                    checked={deadlineType === 'specific'}
                    onChange={(e) => setDeadlineType(e.target.value as 'specific')}
                  />
                  Fecha específica
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    value="range"
                    checked={deadlineType === 'range'}
                    onChange={(e) => setDeadlineType(e.target.value as 'range')}
                  />
                  Rango de fechas
                </label>
              </div>

              {deadlineType === 'specific' ? (
                <input
                  type="date"
                  value={deadlineSpecific}
                  onChange={(e) => setDeadlineSpecific(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                />
              ) : (
                <div className="flex gap-3">
                  <input
                    type="date"
                    value={deadlineStart}
                    onChange={(e) => setDeadlineStart(e.target.value)}
                    placeholder="Fecha inicio"
                    className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  />
                  <input
                    type="date"
                    value={deadlineEnd}
                    onChange={(e) => setDeadlineEnd(e.target.value)}
                    placeholder="Fecha fin"
                    className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  />
                </div>
              )}
            </div>

            {/* Prioridad */}
            <div>
              <label className="block text-sm font-medium mb-2">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
              >
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
                <option value="urgent">Urgente</option>
              </select>
            </div>

            {/* Entregables */}
            <div>
              <label className="block text-sm font-medium mb-2">Entregables</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newDeliverable}
                  onChange={(e) => setNewDeliverable(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                  placeholder="Nombre del entregable"
                />
                <button
                  type="button"
                  onClick={handleAddDeliverable}
                  className="px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-2">
                {deliverables.map(deliverable => (
                  <div key={deliverable.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded">
                    <span>{deliverable.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDeliverable(deliverable.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Crear Tarea
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}