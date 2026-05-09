import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabaseClient'
import { Goal } from '@/types'
import toast from 'react-hot-toast'

export function useGoals(sectionId?: string) {
  const queryClient = useQueryClient()

  const { data: goals, isLoading } = useQuery({
    queryKey: ['goals', sectionId],
    queryFn: async () => {
      let query = supabase.from('goals').select('*')
      if (sectionId) {
        query = query.eq('section_id', sectionId)
      }
      const { data, error } = await query
      if (error) throw error
      return data as Goal[]
    }
  })

  const createGoal = useMutation({
    mutationFn: async (newGoal: Partial<Goal>) => {
      const { data, error } = await supabase
        .from('goals')
        .insert(newGoal)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      toast.success('Meta creada exitosamente')
    },
    onError: () => {
      toast.error('Error al crear la meta')
    }
  })

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Goal>) => {
      const { data, error } = await supabase
        .from('goals')
        .update(updates)
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      toast.success('Meta actualizada')
    }
  })

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      toast.success('Meta eliminada')
    }
  })

  return { goals, isLoading, createGoal, updateGoal, deleteGoal }
}