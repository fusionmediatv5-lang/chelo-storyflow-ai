import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../state/app'

function NewProjectModal({ onClose }: { onClose: () => void }){
  const { createProject } = useApp()
  const [title, setTitle] = useState('')
  const nav = useNavigate()

  function create(){
    const p = createProject({ title: title || 'Untitled Project' })
    onClose()
    nav(`/project/${p.id}`)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-white rounded p-4 w-11/12 max-w-md">
        <h3 className="font-bold mb-2">New Project</h3>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Project title" className="w-full border p-2 rounded mb-3" />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-3 py-1">Cancel</button>
          <button onClick={create} className="px-3 py-1 bg-blue-600 text-white rounded">Create</button>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard(){
  const { projects, deleteProject, duplicateProject, addNotification } = useApp()
  const [showNew, setShowNew] = useState(false)

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowNew(true)} className="bg-blue-600 text-white px-3 py-1 rounded">New Project</button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projects.length === 0 && (
          <div className="p-6 bg-white rounded shadow text-center">
            <p className="mb-3">No projects yet. Create one to get started.</p>
            <button onClick={() => setShowNew(true)} className="px-3 py-1 bg-green-600 text-white rounded">Create project</button>
          </div>
        )}

        {projects.map(p => (
          <div key={p.id} className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold text-lg"><Link to={`/project/${p.id}`}>{p.title}</Link></h3>
            <p className="text-sm text-gray-600 mt-1">Updated {new Date(p.updatedAt).toLocaleString()}</p>
            <div className="mt-3 flex gap-2">
              <Link to={`/project/${p.id}`} className="text-sm text-blue-600">Open</Link>
              <button onClick={() => duplicateProject(p.id)} className="text-sm">Duplicate</button>
              <button onClick={() => { if (confirm('Delete project?')) deleteProject(p.id) }} className="text-sm text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showNew && <NewProjectModal onClose={() => setShowNew(false)} />}
    </div>
  )
}
