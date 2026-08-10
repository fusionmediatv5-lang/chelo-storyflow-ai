import React, { createContext, useContext, useEffect, useState } from 'react'
import { uid } from '../utils/id'

export type Scene = { id: string; title: string; description: string }
export type Character = { id: string; name: string; description: string }
export type Version = { id: string; createdAt: string; snapshot: any }
export type Project = {
  id: string
  title: string
  description?: string
  createdAt: string
  updatedAt: string
  script: string
  characters: Character[]
  scenes: Scene[]
  versions: Version[]
}

type User = { id: string; name: string; email: string } | null

type Notification = { id: string; message: string; type?: 'info'|'success'|'error' }

type AppState = {
  user: User
  projects: Project[]
  notifications: Notification[]
  createProject: (p: Partial<Project>) => Project
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => Project | null
  addNotification: (msg: string, type?: 'info'|'success'|'error') => void
  logout: () => void
}

const AppContext = createContext<AppState | undefined>(undefined)

function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function AppProvider({ children }: { children: React.ReactNode }){
  const [user, setUser] = useState<User>(() => safeParse('sf_user', { id: 'user-1', name: 'Demo User', email: 'demo@example.com' } as User))
  const [projects, setProjects] = useState<Project[]>(() => safeParse('sf_projects', [] as Project[]))
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    try { localStorage.setItem('sf_user', JSON.stringify(user)) } catch {}
  }, [user])

  useEffect(() => {
    try { localStorage.setItem('sf_projects', JSON.stringify(projects)) } catch {}
  }, [projects])

  function addNotification(message: string, type: 'info'|'success'|'error' = 'info'){
    const id = uid()
    setNotifications(n => [...n, { id, message, type }])
    setTimeout(() => {
      setNotifications(n => n.filter(x => x.id !== id))
    }, 4000)
  }

  function createProject(p: Partial<Project>) {
    const now = new Date().toISOString()
    const project: Project = {
      id: uid(),
      title: p.title || 'Untitled Project',
      description: p.description || '',
      createdAt: now,
      updatedAt: now,
      script: p.script || '',
      characters: p.characters || [],
      scenes: p.scenes || [],
      versions: p.versions || [],
    }
    setProjects(s => [project, ...s])
    addNotification('Project created', 'success')
    return project
  }

  function updateProject(id: string, patch: Partial<Project>) {
    setProjects(s => s.map(p => p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p))
    addNotification('Project saved', 'success')
  }

  function deleteProject(id: string) {
    setProjects(s => s.filter(p => p.id !== id))
    addNotification('Project deleted', 'info')
  }

  function duplicateProject(id: string) {
    const src = projects.find(p => p.id === id)
    if (!src) return null
    const copy: Project = JSON.parse(JSON.stringify(src))
    copy.id = uid()
    copy.title = src.title + ' (Copy)'
    copy.createdAt = new Date().toISOString()
    copy.updatedAt = copy.createdAt
    setProjects(s => [copy, ...s])
    addNotification('Project duplicated', 'success')
    return copy
  }

  function logout(){
    setUser(null)
    addNotification('Signed out', 'info')
  }

  const value: AppState = {
    user,
    projects,
    notifications,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    addNotification,
    logout,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(){
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
