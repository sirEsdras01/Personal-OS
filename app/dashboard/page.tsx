'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Sidebar } from '@/app/components/Sidebar'
import { GoalCard } from '@/app/components/GoalCard'
import { ProgressBar } from '@/app/components/ProgressBar'
import { supabase } from '@/lib/supabaseClient'
import { Section, Goal, Task } from '@/types'
import { Plus, TrendingUp, Heart, Briefcase, Target, GraduationCap, Users, Brain } from 'lucide-react'
import { SectionModal } from '@/app/components/SectionModal'

const sectionIcons = {
  'Finanzas Personales': TrendingUp,
  'Bienestar Integral': Heart,
  'Carrera': Briefcase,
  'Proyectos Estratégicos': Target,
  'Desarrollo Personal': GraduationCap,
  'Relaciones Sociales': Users,
}

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const [sections, setSections] = useState<Section[]>([])
  const [goals, setGoals] = useState<Goal[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showSectionModal, setShowSectionModal] = useState(false)
  const [globalProgress, setGlobalProgress] = useState(0)

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    calculateGlobalProgress()
  }, [goals, tasks])

  const fetchData = async () => {
    const { data: sectionsData } = await supabase
      .from('sections')
      .select('*')
      .order('order_index')

    const { data: goalsData } = await supabase
      .from('goals')
      .select('*')
      .eq('status', 'active')

    const { data: tasksData } = await supabase
      .from('tasks')
      .select('*')
      .neq('status', 'archived')

    if (sectionsData) setSections(sectionsData)
    if (goalsData) setGoals(goalsData)
    if (tasksData) setTasks(tasksData)
    setLoading(false)
  }

  const calculateGlobalProgress = () => {
    const totalGoals = goals.length
    if (totalGoals === 0) {
      setGlobalProgress(0)
      return
    }
    
    const totalProgress = goals.reduce((sum, goal) => {
      const goalTasks = tasks.filter(t => t.goal_id === goal.id)
      const completedTasks = goalTasks.filter(t => t.status === 'completed').length
      const progress = goalTasks.length > 0 
        ? (completedTasks / goalTasks.length) * 100 
        : goal.progress
      return sum + progress
    }, 0)
    
    setGlobalProgress(totalProgress / totalGoals)
  }

  const getSectionProgress = (sectionId: string) => {
    const sectionGoals = goals.filter(g => g.section_id === sectionId)
    if (sectionGoals.length === 0) return 0
    
    const totalProgress = sectionGoals.reduce((sum, goal) => {
      const goalTasks = tasks.filter(t => t.goal_id === goal.id)
      const completedTasks = goalTasks.filter(t => t.status === 'completed').length
      const progress = goalTasks.length > 0 
        ? (completedTasks / goalTasks.length) * 100 
        : goal.progress
      return sum + progress
    }, 0)
    
    return totalProgress / sectionGoals.length
  }

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <main className="flex-1 ml-64 p-8">
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500" />
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      
      <main className="flex-1 ml-64 overflow-y-auto">
        <div className="notion-container py-8">
          {/* Barra de Progreso Global */}
          <div className="notion-card p-6 mb-8">
            <h2 className="text-xl font-semibold mb-3">Progreso Global</h2>
            <ProgressBar progress={globalProgress} showPercentage />
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              {Math.round(globalProgress)}% de tus metas completadas
            </p>
          </div>

          {/* Secciones */}
          <div className="space-y-8">
            {sections.map(section => {
              const Icon = sectionIcons[section.name as keyof typeof sectionIcons] || Brain
              const sectionProgress = getSectionProgress(section.id)
              const sectionGoals = goals.filter(g => g.section_id === section.id)
              
              return (
                <div key={section.id} className="notion-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <Icon className="w-6 h-6 text-blue-500" />
                      <h2 className="text-2xl font-semibold">{section.name}</h2>
                      <span className="text-sm text-gray-500">
                        {sectionGoals.length} metas
                      </span>
                    </div>
                    <ProgressBar progress={sectionProgress} showPercentage={false} />
                  </div>
                  
                  <div className="space-y-3">
                    {sectionGoals.map(goal => (
                      <GoalCard
                        key={goal.id}
                        goal={goal}
                        tasks={tasks.filter(t => t.goal_id === goal.id)}
                        onUpdate={fetchData}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </main>

      <SectionModal
        isOpen={showSectionModal}
        onClose={() => setShowSectionModal(false)}
        onSectionCreated={fetchData}
      />
    </div>
  )
}