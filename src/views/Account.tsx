import React from 'react'
import { useApp } from '../state/app'

export default function Account(){
  const { user, addNotification } = useApp()
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Account</h1>
      <div className="bg-white p-4 rounded">
        <div className="mb-2">Name: {user?.name}</div>
        <div className="mb-2">Email: {user?.email}</div>
        <div className="flex gap-2">
          <button onClick={() => addNotification('Profile updated (mock)', 'success')} className="px-3 py-1 bg-blue-600 text-white rounded">Save</button>
        </div>
      </div>
    </div>
  )
}
