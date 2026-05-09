'use client'

import { useState } from 'react'
import { Dialog } from '@headlessui/react'
import { X } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import toast from 'react-hot-toast'

interface SectionModalProps {
  isOpen: boolean
  onClose: () => void
  onSectionCreated: () => void
}

export function SectionModal({ isOpen, onClose, onSectionCreated }: SectionModalProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('📁')
  const [loading, setLoading] = useState(false)

  const icons = ['💰', '🧘', '💼', '🎯', '📚', '👥', '🏋️', '🧠', '🎨', '🚀', '💡', '🌟']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from('sections')
      .insert({
        name,
        description,
        icon,
        is_custom: true,
        order_index: Date.now()
      })

    if (error) {
      toast.error('Error al crear la sección')
    } else {
      toast.success('Sección creada exitosamente')
      onSectionCreated()
      onClose()
      resetForm()
    }
    setLoading(false)
  }

  const resetForm = () => {
    setName('')
    setDescription('')
    setIcon('📁')
  }

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/50" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-md w-full bg-white dark:bg-gray-900 rounded-xl shadow-xl">
          <div className="flex justify-between items-center p-6 border-b dark:border-gray-800">
            <Dialog.Title className="text-xl font-semibold">
              Crear Nueva Sección
            </Dialog.Title>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Proyectos Creativos"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Descripción</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700 focus:ring-2 focus:ring-blue-500"
                placeholder="Describe esta área de tu vida..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Ícono</label>
              <div className="grid grid-cols-6 gap-2">
                {icons.map((ico) => (
                  <button
                    key={ico}
                    type="button"
                    onClick={() => setIcon(ico)}
                    className={`text-2xl p-2 rounded-lg transition-all ${
                      icon === ico 
                        ? 'bg-blue-100 dark:bg-blue-900 scale-110' 
                        : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    {ico}
                  </button>
                ))}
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
                {loading ? 'Creando...' : 'Crear Sección'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}