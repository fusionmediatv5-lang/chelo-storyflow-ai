import React from 'react'
import { useApp } from '../state/app'

export default function Notifications(){
  const { notifications } = useApp()
  return (
    <div aria-live="polite" className="fixed z-50 top-4 right-4 flex flex-col gap-2 w-80 max-w-full">
      {notifications.map(n => (
        <div key={n.id} className={`rounded p-3 shadow-md border ${n.type === 'success' ? 'bg-green-50 border-green-200' : n.type === 'error' ? 'bg-red-50 border-red-200' : 'bg-white border-gray-200'}`}>
          <div className="text-sm text-gray-800">{n.message}</div>
        </div>
      ))}
    </div>
  )
}
