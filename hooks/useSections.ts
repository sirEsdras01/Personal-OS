import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabaseClient'
import { Section } from '@/types'
import toast from 'react-hot-toast'

export function useSections() {
  const queryClient = useQueryClient()

  const { data: sections, isLoading } = useQuery({
    queryKey: ['sections'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sections')
        .select('*')
        .order('order_index')
      if (error) throw error
      return data as Section[]
    }
  })

  const createSection = useMutation({
    mutationFn: async (newSection: Partial<Section>) => {
      const { data, error } = await supabase
        .from('sections')
        .insert(newSection)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sections'] })
      toast.success('Sección creada exitosamente')
    }
  })

  return { sections, isLoading, createSection }
}