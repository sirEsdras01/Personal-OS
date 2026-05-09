-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabla de usuarios (extiende la tabla auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de secciones personalizadas
CREATE TABLE public.sections (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT,
  parent_id UUID REFERENCES public.sections(id),
  order_index INTEGER DEFAULT 0,
  is_custom BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, name)
);

-- Tabla de metas (SMART)
CREATE TABLE public.goals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  specific TEXT,
  measurable TEXT,
  achievable TEXT,
  relevant TEXT,
  time_bound TEXT,
  target_date DATE,
  start_date DATE,
  progress DECIMAL(5,2) DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de tareas con entregables
CREATE TABLE public.tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES public.goals(id) ON DELETE CASCADE,
  section_id UUID REFERENCES public.sections(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  deliverables JSONB DEFAULT '[]',
  deadline_type TEXT CHECK (deadline_type IN ('range', 'specific')),
  deadline_start DATE,
  deadline_end DATE,
  deadline_specific DATE,
  estimated_hours INTEGER,
  attachments JSONB DEFAULT '[]',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de logros
CREATE TABLE public.achievements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  achieved_date DATE DEFAULT CURRENT_DATE,
  category TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de personas admiradas
CREATE TABLE public.admired_people (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT,
  reason TEXT,
  quote TEXT,
  image_url TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de citas motivacionales
CREATE TABLE public.motivational_quotes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  quote TEXT NOT NULL,
  author TEXT,
  category TEXT,
  is_active BOOLEAN DEFAULT TRUE
);

-- Insertar datos iniciales
INSERT INTO public.sections (user_id, name, description, icon, order_index) 
SELECT 
  auth.users.id,
  'Finanzas Personales',
  'Control de gastos, ahorros e inversiones',
  '💰',
  1
FROM auth.users
ON CONFLICT DO NOTHING;

INSERT INTO public.sections (user_id, name, description, icon, order_index)
SELECT 
  auth.users.id,
  'Bienestar Integral',
  'Salud física y mental',
  '🧘',
  2
FROM auth.users
ON CONFLICT DO NOTHING;

INSERT INTO public.sections (user_id, name, description, icon, order_index)
SELECT 
  auth.users.id,
  'Carrera',
  'Desarrollo profesional y académico',
  '💼',
  3
FROM auth.users
ON CONFLICT DO NOTHING;

INSERT INTO public.motivational_quotes (quote, author, category) VALUES
('El éxito no es la clave de la felicidad. La felicidad es la clave del éxito.', 'Albert Schweitzer', 'éxito'),
('La única forma de hacer un gran trabajo es amar lo que haces.', 'Steve Jobs', 'trabajo'),
('No cuentes los días, haz que los días cuenten.', 'Muhammad Ali', 'motivación'),
('El futuro depende de lo que hagas hoy.', 'Mahatma Gandhi', 'futuro');

-- Índices para optimización
CREATE INDEX idx_goals_user_id ON public.goals(user_id);
CREATE INDEX idx_goals_section_id ON public.goals(section_id);
CREATE INDEX idx_tasks_user_id ON public.tasks(user_id);
CREATE INDEX idx_tasks_goal_id ON public.tasks(goal_id);
CREATE INDEX idx_tasks_deadline ON public.tasks(deadline_specific, deadline_end);

-- Políticas de seguridad RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admired_people ENABLE ROW LEVEL SECURITY;

-- Políticas: Cada usuario solo ve sus propios datos
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can manage own sections" ON public.sections
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own goals" ON public.goals
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own tasks" ON public.tasks
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own achievements" ON public.achievements
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Public can view quotes" ON public.motivational_quotes
  FOR SELECT USING (true);