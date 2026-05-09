'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Calendar, 
  Kanban, 
  ListTodo,
  Settings,
  TrendingUp,
  Heart,
  Briefcase,
  Sparkles,
  GraduationCap,
  Users,
  Target
} from 'lucide-react'

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: Calendar, label: 'Timeline', href: '/dashboard/timeline' },
  { icon: Kanban, label: 'Board View', href: '/dashboard/board' },
  { icon: ListTodo, label: 'All Tasks', href: '/dashboard/all-tasks' },
  { separator: true },
  { icon: TrendingUp, label: 'Finanzas', href: '/dashboard?section=finanzas' },
  { icon: Heart, label: 'Bienestar', href: '/dashboard?section=bienestar' },
  { icon: Briefcase, label: 'Carrera', href: '/dashboard?section=carrera' },
  { icon: Target, label: 'Proyectos', href: '/dashboard?section=proyectos' },
  { icon: GraduationCap, label: 'Desarrollo', href: '/dashboard?section=desarrollo' },
  { icon: Users, label: 'Relaciones', href: '/dashboard?section=relaciones' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <Sparkles className="w-6 h-6 text-blue-500" />
          <span className="font-bold text-xl">Mi Vida</span>
        </div>
        
        <nav className="space-y-1">
          {menuItems.map((item, idx) => {
            if ('separator' in item) {
              return <div key={idx} className="my-4 border-t border-gray-200 dark:border-gray-800" />
            }
            
            const isActive = pathname === item.href
            return (
              <Link
                key={idx}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}