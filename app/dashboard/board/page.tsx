'use client'

import { Sidebar } from './../../components/Sidebar'
import { BoardView } from './../../components/BoardView'

export default function BoardPage() {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
      <Sidebar />
      <main className="flex-1 ml-64 overflow-y-auto">
        <div className="notion-container py-8">
          <BoardView />
        </div>
      </main>
    </div>
  )
}