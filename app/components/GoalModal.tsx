'use client'

import { useState } from 'react'
import { Dialog } from '@headlessui/react'
import { X } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'

interface GoalModalProps {
  isOpen: boolean
  onClose: () => void
  sectionId: string
  onGoalCreated: () => void
}

export function GoalModal({ isOpen, onClose, sectionId, onGoalCreated }: GoalModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [specific, setSpecific] = useState('')
  const [measurable, setMeasurable] = useState('')
  const [achievable, setAchievable] = useState('')
  const [relevant, setRelevant] = useState('')
  const [timeBound, setTimeBound] = useState('')
  const [targetDate, setTargetDate] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from('goals')
      .insert({
        section_id: sectionId,
        title,
        description,
        specific,
        measurable,
        achievable,
        relevant,
        time_bound: timeBound,
        target_date: targetDate || null,
        priority,
        progress: 0
      })

    if (error) {
      toast.error('Error al crear la meta')
    } else {
      toast.success('Meta creada exitosamente')
      onGoalCreated()
      onClose()
      resetForm()
    }
    setLoading(false)
  }

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setSpecific('')
    setMeasurable('')
    setAchievable('')
    setRelevant('')
    setTimeBound('')
    setTargetDate('')
    setPriority('medium')
  }

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
        <Dialog.Panel className="mx-auto max-w-2xl w-full bg-white dark:bg-gray-900 rounded-xl shadow-xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 flex justify-between items-center p-6 border-b dark:border-gray-800 bg-white dark:bg-gray-900">
            <Dialog.Title className="text-xl font-semibold">
              Nueva Meta SMART
            </Dialog.Title>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Título *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500"
                placeholder="¿Qué quieres lograr?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Descripción</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                placeholder="Describe tu meta..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  🎯 Específico (S)
                </label>
                <textarea
                  value={specific}
                  onChange={(e) => setSpecific(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
                  placeholder="¿Qué exactamente quieres lograr?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  📊 Medible (M)
                </label>
                <textarea
                  value={measurable}
                  onChange={(e) => setMeasurable(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
                  placeholder="¿Cómo medirás el progreso?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  ✅ Alcanzable (A)
                </label>
                <textarea
                  value={achievable}
                  onChange={(e) => setAchievable(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
                  placeholder="¿Es realista esta meta?"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  🔗 Relevante (R)
                </label>
                <textarea
                  value={relevant}
                  onChange={(e) => setRelevant(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 text-sm"
                  placeholder="¿Por qué es importante?"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                ⏰ Con Plazo (T)
              </label>
              <textarea
                value={timeBound}
                onChange={(e) => setTimeBound(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                placeholder="¿Cuándo quieres lograrlo?"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Fecha objetivo</label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Prioridad</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
                >
                  <option value="low">🟢 Baja</option>
                  <option value="medium">🟡 Media</option>
                  <option value="high">🟠 Alta</option>
                  <option value="urgent">🔴 Urgente</option>
                </select>
              </div>
            </div>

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
                disabled={loading}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {loading ? 'Creando...' : 'Crear Meta'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}