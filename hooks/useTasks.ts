import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabaseClient'
import { Task } from '@/types'
import toast from 'react-hot-toast'

export function useTasks(goalId?: string, sectionId?: string) {
  const queryClient = useQueryClient()

  const { data: tasks, isLoading } = useQuery({
    queryKey: ['tasks', goalId, sectionId],
    queryFn: async () => {
      let query = supabase.from('tasks').select('*').order('order_index')
      if (goalId) {
        query = query.eq('goal_id', goalId)
      }
      if (sectionId) {
        query = query.eq('section_id', sectionId)
      }
      const { data, error } = await query
      if (error) throw error
      return data as Task[]
    }
  })

  const createTask = useMutation({
    mutationFn: async (newTask: Partial<Task>) => {
      const { data, error } = await supabase
        .from('tasks')
        .insert(newTask)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['goals'] })
      toast.success('Tarea creada exitosamente')
    }
  })

  const updateTaskStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Task['status'] }) => {
      const { data, error } = await supabase
        .from('tasks')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['goals'] })
    }
  })

  return { tasks, isLoading, createTask, updateTaskStatus }
}