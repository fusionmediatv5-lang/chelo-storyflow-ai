import React, { createContext, useContext, useEffect, useState } from 'react'
import { uid } from '../utils/id'

export type Scene = { id: string; title: string; description: string }
export type Character = { id: string; name: string; description: string }
export type Version = { id: string; createdAt: string; snapshot: any }
export type ExportRecord = { id: string; type: 'video'|'script'; name: string; createdAt: string; blobUrl: string }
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
  exports?: ExportRecord[]
  storyboardImages?: Record<string,string>
  settings?: Record<string,any>
}

type User = { id: string; name: string; email: string } | null

type Notification = { id: string; message: string; type?: 'info'|'success'|'error' }

export type AppState = {
  user: User
  projects: Project[]
  notifications: Notification[]
  createProject: (p: Partial<Project>) => Project
  updateProject: (id: string, patch: Partial<Project>) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => Project | null

  // characters
  createCharacter: (projectId: string, c: Partial<Character>) => Character | null
  updateCharacter: (projectId: string, id: string, patch: Partial<Character>) => void
  deleteCharacter: (projectId: string, id: string) => void
  duplicateCharacter: (projectId: string, id: string) => Character | null

  // scenes
  createScene: (projectId: string, s: Partial<Scene>) => Scene | null
  updateScene: (projectId: string, id: string, patch: Partial<Scene>) => void
  deleteScene: (projectId: string, id: string) => void
  duplicateScene: (projectId: string, id: string) => Scene | null
  moveScene: (projectId: string, fromIndex: number, toIndex: number) => void

  // versions
  saveVersion: (projectId: string) => Version | null
  restoreVersion: (projectId: string, versionId: string) => void
  deleteVersion: (projectId: string, versionId: string) => void

  // exports
  addExport: (projectId: string, e: ExportRecord) => void

  addNotification: (msg: string, type?: 'info'|'success'|'error') => void
  logout: () => void
}

const AppContext = createContext<AppState | undefined>(undefined)

function safeParse<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : fallback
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
    setTimeout(() => setNotifications(n => n.filter(x => x.id !== id)), 4000)
  }

  function createProject(p: Partial<Project>){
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
      exports: p.exports || [],
      storyboardImages: p.storyboardImages || {},
      settings: p.settings || {}
    }
    setProjects(s => [project, ...s])
    addNotification('Project created', 'success')
    return project
  }

  function updateProject(id: string, patch: Partial<Project>){
    setProjects(s => s.map(p => p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p))
    addNotification('Project saved', 'success')
  }

  function deleteProject(id: string){
    setProjects(s => s.filter(p => p.id !== id))
    addNotification('Project deleted', 'info')
  }

  function duplicateProject(id: string){
    const src = projects.find(p => p.id === id)
    if (!src) return null
    const copy: Project = JSON.parse(JSON.stringify(src))
    copy.id = uid()
    copy.title = src.title + ' (Copy)'
    copy.createdAt = new Date().toISOString()
    copy.updatedAt = copy.createdAt
    // regenerate IDs for scenes/characters/versions
    copy.characters = copy.characters.map(c => ({ ...c, id: uid() }))
    copy.scenes = copy.scenes.map(s => ({ ...s, id: uid() }))
    copy.versions = []
    setProjects(s => [copy, ...s])
    addNotification('Project duplicated', 'success')
    return copy
  }

  // Characters
  function createCharacter(projectId: string, c: Partial<Character>){
    const p = projects.find(x => x.id === projectId)
    if (!p) return null
    const char: Character = { id: uid(), name: c.name || 'New Character', description: c.description || '' }
    const next = [char, ...p.characters]
    updateProject(projectId, { characters: next })
    addNotification('Character created', 'success')
    return char
  }
  function updateCharacter(projectId: string, id: string, patch: Partial<Character>){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const next = p.characters.map(c => c.id === id ? { ...c, ...patch } : c)
    updateProject(projectId, { characters: next })
    addNotification('Character updated', 'success')
  }
  function deleteCharacter(projectId: string, id: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const next = p.characters.filter(c => c.id !== id)
    updateProject(projectId, { characters: next })
    addNotification('Character deleted', 'info')
  }
  function duplicateCharacter(projectId: string, id: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return null
    const src = p.characters.find(c => c.id === id)
    if (!src) return null
    const copy = { ...JSON.parse(JSON.stringify(src)), id: uid(), name: src.name + ' (Copy)' }
    const next = [copy, ...p.characters]
    updateProject(projectId, { characters: next })
    addNotification('Character duplicated', 'success')
    return copy
  }

  // Scenes
  function createScene(projectId: string, s: Partial<Scene>){
    const p = projects.find(x => x.id === projectId)
    if (!p) return null
    const scene: Scene = { id: uid(), title: s.title || 'New Scene', description: s.description || '' }
    const next = [scene, ...p.scenes]
    updateProject(projectId, { scenes: next })
    addNotification('Scene created', 'success')
    return scene
  }
  function updateScene(projectId: string, id: string, patch: Partial<Scene>){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const next = p.scenes.map(s => s.id === id ? { ...s, ...patch } : s)
    updateProject(projectId, { scenes: next })
    addNotification('Scene updated', 'success')
  }
  function deleteScene(projectId: string, id: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const next = p.scenes.filter(s => s.id !== id)
    updateProject(projectId, { scenes: next })
    addNotification('Scene deleted', 'info')
  }
  function duplicateScene(projectId: string, id: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return null
    const src = p.scenes.find(s => s.id === id)
    if (!src) return null
    const copy = { ...JSON.parse(JSON.stringify(src)), id: uid(), title: src.title + ' (Copy)' }
    const next = [copy, ...p.scenes]
    updateProject(projectId, { scenes: next })
    addNotification('Scene duplicated', 'success')
    return copy
  }
  function moveScene(projectId: string, fromIndex: number, toIndex: number){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const arr = [...p.scenes]
    if (fromIndex<0 || fromIndex>=arr.length || toIndex<0 || toIndex>=arr.length) return
    const [item] = arr.splice(fromIndex,1)
    arr.splice(toIndex,0,item)
    updateProject(projectId, { scenes: arr })
    addNotification('Scene moved', 'info')
  }

  // Versions
  function saveVersion(projectId: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return null
    const snapshot = JSON.parse(JSON.stringify(p))
    const v: Version = { id: uid(), createdAt: new Date().toISOString(), snapshot }
    const next = [v, ...p.versions]
    updateProject(projectId, { versions: next })
    addNotification('Version saved', 'success')
    return v
  }
  function restoreVersion(projectId: string, versionId: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const v = p.versions.find(x => x.id === versionId)
    if (!v) return
    const restored = JSON.parse(JSON.stringify(v.snapshot)) as Project
    // keep id/time
    restored.id = p.id
    restored.createdAt = p.createdAt
    restored.updatedAt = new Date().toISOString()
    // replace project
    setProjects(s => s.map(pr => pr.id===projectId ? restored : pr))
    addNotification('Version restored', 'success')
  }
  function deleteVersion(projectId: string, versionId: string){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const next = p.versions.filter(v => v.id !== versionId)
    updateProject(projectId, { versions: next })
    addNotification('Version deleted', 'info')
  }

  // exports
  function addExport(projectId: string, e: ExportRecord){
    const p = projects.find(x => x.id === projectId)
    if (!p) return
    const next = [...(p.exports||[]), e]
    updateProject(projectId, { exports: next })
    addNotification('Export added', 'success')
  }

  function logout(){ setUser(null); addNotification('Signed out','info') }

  const value: AppState = {
    user,
    projects,
    notifications,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    createCharacter,
    updateCharacter,
    deleteCharacter,
    duplicateCharacter,
    createScene,
    updateScene,
    deleteScene,
    duplicateScene,
    moveScene,
    saveVersion,
    restoreVersion,
    deleteVersion,
    addExport,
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
