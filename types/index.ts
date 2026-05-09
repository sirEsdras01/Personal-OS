export interface Section {
  id: string
  name: string
  description: string | null
  icon: string | null
  color: string | null
  parent_id: string | null
  order_index: number
  is_custom: boolean
  created_at: string
  updated_at: string
  goals?: Goal[]
  progress?: number
}

export interface Goal {
  id: string
  section_id: string
  title: string
  description: string | null
  specific: string | null
  measurable: string | null
  achievable: string | null
  relevant: string | null
  time_bound: string | null
  target_date: string | null
  start_date: string | null
  progress: number
  status: 'active' | 'completed' | 'archived'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  created_at: string
  updated_at: string
  tasks?: Task[]
}

export interface Task {
  id: string
  goal_id: string | null
  section_id: string | null
  title: string
  description: string | null
  deliverables: Deliverable[]
  deadline_type: 'range' | 'specific' | null
  deadline_start: string | null
  deadline_end: string | null
  deadline_specific: string | null
  estimated_hours: number | null
  attachments: Attachment[]
  status: 'pending' | 'in_progress' | 'completed' | 'blocked'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  order_index: number
  created_at: string
  updated_at: string
}

export interface Deliverable {
  id: string
  name: string
  completed: boolean
  due_date?: string
}

export interface Attachment {
  id: string
  name: string
  url: string
  type: string
  size: number
}

export interface Achievement {
  id: string
  title: string
  description: string | null
  achieved_date: string
  category: string | null
  image_url: string | null
}

export interface AdmiredPerson {
  id: string
  name: string
  role: string | null
  reason: string | null
  quote: string | null
  image_url: string | null
  order_index: number
}