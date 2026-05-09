'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'

interface AdmiredPerson {
  id: string
  name: string
  role: string
  quote: string
  reason: string
  image_url: string
}

export function AdmiredPeople() {
  const [people, setPeople] = useState<AdmiredPerson[]>([])

  useEffect(() => {
    fetchAdmiredPeople()
  }, [])

  const fetchAdmiredPeople = async () => {
    const { data } = await supabase
      .from('admired_people')
      .select('*')
      .order('order_index')
      .limit(3)

    if (data) setPeople(data)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {people.map((person, idx) => (
        <motion.div
          key={person.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {person.name[0]}
            </div>
            <div>
              <h3 className="font-semibold">{person.name}</h3>
              <p className="text-xs text-gray-500">{person.role}</p>
            </div>
          </div>
          
          {person.quote && (
            <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <Quote className="w-4 h-4 text-gray-400 mb-1" />
              <p className="text-sm italic">"{person.quote}"</p>
            </div>
          )}
          
          {person.reason && (
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              💭 {person.reason}
            </p>
          )}
        </motion.div>
      ))}
    </div>
  )
}