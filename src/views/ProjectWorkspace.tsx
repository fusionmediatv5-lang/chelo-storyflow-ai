import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useApp, Project as ProjectType, Scene, Character } from '../state/app'
import { IconPlus, IconSave } from '../components/icons'
import { uid } from '../utils/id'

function useProject(projectId?: string){
  const { projects, updateProject, createProject, deleteProject } = useApp()
  const project = projects.find(p => p.id === projectId) || null
  return { project, updateProject, createProject, deleteProject }
}

function ScriptEditor({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const [text, setText] = useState(project.script || '')
  const [saving, setSaving] = useState(false)
  useEffect(() => setText(project.script || ''), [project.id])

  // autosave debounce
  useEffect(() => {
    setSaving(true)
    const t = setTimeout(() => {
      updateProject(project.id, { script: text })
      setSaving(false)
      // local notification
      addNotification('Script autosaved', 'success')
    }, 600)
    return () => clearTimeout(t)
  }, [text])

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Script</h2>
        <div className="text-sm text-gray-400">{saving ? 'Saving...' : 'Saved'}</div>
      </div>
      <textarea value={text} onChange={e => setText(e.target.value)} className="w-full min-h-[220px] p-3 bg-gray-900 text-white rounded resize-none" />
    </div>
  )
}

function AIAssist({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const [loading, setLoading] = useState(false)

  async function doAssist(action: 'continue'|'summarize'|'improve'){
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 900))
    const inserted = action === 'continue' ? '\n\n[AI CONTINUE]\n' + 'The story continues with an unexpected twist...' : action === 'summarize' ? '\n\n[AI SUMMARY]\nA concise summary of the current scene.' : '\n\n[AI IMPROVED]\nImproved dialogue and pacing.'
    updateProject(project.id, { script: (project.script || '') + inserted })
    addNotification(`AI ${action} completed`, 'success')
    setLoading(false)
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">AI Assist</h2>
      <div className="flex gap-2">
        <button disabled={loading} onClick={() => doAssist('continue')} className="px-3 py-2 bg-indigo-600 text-white rounded disabled:opacity-60">Continue</button>
        <button disabled={loading} onClick={() => doAssist('improve')} className="px-3 py-2 bg-green-600 text-white rounded disabled:opacity-60">Improve</button>
        <button disabled={loading} onClick={() => doAssist('summarize')} className="px-3 py-2 bg-yellow-600 text-white rounded disabled:opacity-60">Summarize</button>
      </div>
    </div>
  )
}

function CharactersPanel({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const [list, setList] = useState<Character[]>(project.characters || [])
  useEffect(() => setList(project.characters || []), [project.id])

  function create(){
    const c: Character = { id: uid(), name: 'New Character', description: '' }
    const next = [c, ...list]
    setList(next)
    updateProject(project.id, { characters: next })
    addNotification('Character created', 'success')
  }
  function saveChar(updated: Character){
    const next = list.map(x => x.id === updated.id ? updated : x)
    setList(next)
    updateProject(project.id, { characters: next })
    addNotification('Character saved', 'success')
  }
  function del(id: string){
    const next = list.filter(x => x.id !== id)
    setList(next)
    updateProject(project.id, { characters: next })
    addNotification('Character deleted', 'info')
  }
  function duplicate(id: string){
    const src = list.find(x => x.id === id)
    if (!src) return
    const copy = { ...JSON.parse(JSON.stringify(src)), id: uid(), name: src.name + ' (Copy)' }
    const next = [copy, ...list]
    setList(next)
    updateProject(project.id, { characters: next })
    addNotification('Character duplicated', 'success')
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Characters</h2>
        <button onClick={create} className="px-2 py-1 bg-white text-gray-900 rounded">New</button>
      </div>
      <div className="mt-3 grid gap-2">
        {list.map(c => (
          <div key={c.id} className="p-3 bg-gray-800 text-white rounded">
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-sm text-gray-300">{c.description}</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => duplicate(c.id)} className="px-2 py-1 bg-gray-600 rounded">Dup</button>
                <button onClick={() => del(c.id)} className="px-2 py-1 bg-red-600 rounded">Del</button>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && (<div className="p-4 bg-gray-900 text-gray-300 rounded">No characters yet</div>)}
      </div>
    </div>
  )
}

function ScenesPanel({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const [list, setList] = useState<Scene[]>(project.scenes || [])
  useEffect(() => setList(project.scenes || []), [project.id])

  function create(){
    const s: Scene = { id: uid(), title: 'New Scene', description: '' }
    const next = [s, ...list]
    setList(next)
    updateProject(project.id, { scenes: next })
    addNotification('Scene created', 'success')
  }
  function saveScene(updated: Scene){
    const next = list.map(x => x.id === updated.id ? updated : x)
    setList(next)
    updateProject(project.id, { scenes: next })
    addNotification('Scene saved', 'success')
  }
  function del(id: string){
    const next = list.filter(x => x.id !== id)
    setList(next)
    updateProject(project.id, { scenes: next })
    addNotification('Scene deleted', 'info')
  }
  function duplicate(id: string){
    const src = list.find(x => x.id === id)
    if (!src) return
    const copy = { ...JSON.parse(JSON.stringify(src)), id: uid(), title: src.title + ' (Copy)' }
    const next = [copy, ...list]
    setList(next)
    updateProject(project.id, { scenes: next })
    addNotification('Scene duplicated', 'success')
  }
  function moveUp(idx: number){
    if (idx <= 0) return
    const arr = [...list]
    const [item] = arr.splice(idx,1)
    arr.splice(idx-1,0,item)
    setList(arr)
    updateProject(project.id, { scenes: arr })
    addNotification('Scene moved', 'info')
  }
  function moveDown(idx:number){
    if (idx >= list.length-1) return
    const arr = [...list]
    const [item] = arr.splice(idx,1)
    arr.splice(idx+1,0,item)
    setList(arr)
    updateProject(project.id, { scenes: arr })
    addNotification('Scene moved', 'info')
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Scenes</h2>
        <button onClick={create} className="px-2 py-1 bg-white text-gray-900 rounded">New</button>
      </div>
      <div className="mt-3 grid gap-2">
        {list.map((s, idx) => (
          <div key={s.id} className="p-3 bg-gray-800 text-white rounded">
            <div className="flex justify-between items-start gap-2">
              <div>
                <div className="font-medium">{s.title}</div>
                <div className="text-sm text-gray-300">{s.description}</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => moveUp(idx)} className="px-2 py-1 bg-gray-600 rounded">↑</button>
                <button onClick={() => moveDown(idx)} className="px-2 py-1 bg-gray-600 rounded">↓</button>
                <button onClick={() => duplicate(s.id)} className="px-2 py-1 bg-gray-600 rounded">Dup</button>
                <button onClick={() => del(s.id)} className="px-2 py-1 bg-red-600 rounded">Del</button>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && (<div className="p-4 bg-gray-900 text-gray-300 rounded">No scenes yet</div>)}
      </div>
    </div>
  )
}

function Storyboard({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [images, setImages] = useState<Record<string,string>>(project.storyboardImages || {})

  useEffect(()=>{
    setImages(project.storyboardImages || {})
  },[project.id])

  async function generate(sceneId: string){
    setLoadingId(sceneId)
    // mock generate
    await new Promise(r => setTimeout(r, 1200))
    const dataUrl = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200"><rect width="100%" height="100%" fill="#111"/><text x="20" y="40" fill="#fff">Scene ${sceneId}</text></svg>`)
    const next = { ...images, [sceneId]: dataUrl }
    setImages(next)
    updateProject(project.id, { storyboardImages: next })
    setLoadingId(null)
    addNotification('Image generated (mock)', 'success')
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Storyboard</h2>
      <div className="grid gap-3 mt-3">
        {project.scenes.map(s => (
          <div key={s.id} className="bg-gray-900 p-3 rounded">
            <div className="flex items-center justify-between">
              <div>{s.title}</div>
              <div className="flex gap-2">
                <button disabled={loadingId===s.id} onClick={() => generate(s.id)} className="px-2 py-1 bg-indigo-600 rounded">{loadingId===s.id ? 'Generating...' : 'Generate Image'}</button>
              </div>
            </div>
            <div className="mt-2">
              {images[s.id] ? <img src={images[s.id]} alt={s.title} className="w-full rounded" /> : <div className="h-32 bg-gray-800 rounded flex items-center justify-center text-gray-400">No image</div>}
            </div>
          </div>
        ))}
        {project.scenes.length===0 && <div className="p-4 bg-gray-900 text-gray-300 rounded">No storyboard scenes</div>}
      </div>
    </div>
  )
}

function GenerateVideoPanel({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const [rendering, setRendering] = useState(false)
  const [progress, setProgress] = useState(0)

  async function startRender(){
    setRendering(true)
    setProgress(0)
    for (let i=0;i<=100;i+=10){
      await new Promise(r => setTimeout(r, 200))
      setProgress(i)
    }
    // create mock export
    const blob = new Blob([`Mock video for project ${project.title}`], { type: 'video/mp4' })
    const exportRecord = { id: uid(), type: 'video', name: `${project.title}-render.mp4`, createdAt: new Date().toISOString(), blobUrl: URL.createObjectURL(blob) }
    const nextExports = [...(project.exports||[]), exportRecord]
    updateProject(project.id, { exports: nextExports })
    setRendering(false)
    addNotification('Video render complete', 'success')
  }

  return (
    <div>
      <h2 className="text-lg font-semibold">Generate Video</h2>
      <div className="mt-3">
        <button onClick={startRender} disabled={rendering} className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-60">{rendering ? `Rendering ${progress}%` : 'Generate Video'}</button>
      </div>
    </div>
  )
}

function TimelinePanel({ project }:{ project: ProjectType }){
  const [playing, setPlaying] = useState(false)
  const [pos, setPos] = useState(0)
  useEffect(()=>{ if (!playing) return; const t = setInterval(()=> setPos(p=> Math.min(100,p+5)),500); return ()=> clearInterval(t) },[playing])
  return (
    <div>
      <h2 className="text-lg font-semibold">Timeline</h2>
      <div className="mt-3 p-3 bg-gray-900 rounded">
        <div className="flex items-center gap-2">
          <button onClick={() => setPlaying(p=>!p)} className="px-3 py-1 bg-white text-gray-900 rounded">{playing ? 'Pause' : 'Play'}</button>
          <div className="flex-1 bg-gray-800 h-3 rounded overflow-hidden">
            <div style={{ width: `${pos}%` }} className="h-3 bg-indigo-500" />
          </div>
          <div className="w-12 text-right text-sm">{pos}%</div>
        </div>
      </div>
    </div>
  )
}

function ExportsPanel({ project }:{ project: ProjectType }){
  const { addNotification } = useApp()
  function download(e: any){
    // blobUrl already stored
    const a = document.createElement('a')
    a.href = e.blobUrl
    a.download = e.name
    document.body.appendChild(a)
    a.click()
    a.remove()
    addNotification('Export downloaded', 'success')
  }
  return (
    <div>
      <h2 className="text-lg font-semibold">Exports</h2>
      <div className="mt-3 grid gap-2">
        {(project.exports||[]).map(e => (
          <div key={e.id} className="p-3 bg-gray-900 rounded flex items-center justify-between">
            <div>
              <div className="font-medium">{e.name}</div>
              <div className="text-sm text-gray-400">{new Date(e.createdAt).toLocaleString()}</div>
            </div>
            <div>
              <button onClick={() => download(e)} className="px-3 py-1 bg-indigo-600 rounded">Download</button>
            </div>
          </div>
        ))}
        {(project.exports||[]).length===0 && <div className="p-4 bg-gray-800 text-gray-300 rounded">No exports yet</div>}
      </div>
    </div>
  )
}

function VersionsPanel({ project }:{ project: ProjectType }){
  const { saveVersion, restoreVersion, deleteVersion, addNotification } = useApp()
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Versions</h2>
        <div className="flex gap-2">
          <button onClick={() => { saveVersion(project.id); addNotification('Version saved', 'success') }} className="px-3 py-1 bg-white text-gray-900 rounded">Save Version</button>
        </div>
      </div>
      <div className="mt-3 grid gap-2">
        {(project.versions||[]).map(v => (
          <div key={v.id} className="p-3 bg-gray-900 rounded flex items-center justify-between">
            <div>
              <div className="font-medium">{new Date(v.createdAt).toLocaleString()}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => restoreVersion(project.id, v.id)} className="px-2 py-1 bg-green-600 rounded">Restore</button>
              <button onClick={() => deleteVersion(project.id, v.id)} className="px-2 py-1 bg-red-600 rounded">Delete</button>
            </div>
          </div>
        ))}
        {(project.versions||[]).length===0 && <div className="p-4 bg-gray-800 text-gray-300 rounded">No versions yet</div>}
      </div>
    </div>
  )
}

function IntegrationsPanel({ project }:{ project: ProjectType }){
  const { updateProject, addNotification } = useApp()
  const settings = project.settings || {}
  function toggle(key: string){
    const next = { ...(project.settings||{}), [key]: !settings[key] }
    updateProject(project.id, { settings: next })
    addNotification('Integration updated', 'success')
  }
  return (
    <div>
      <h2 className="text-lg font-semibold">Integrations</h2>
      <div className="mt-3 grid gap-2">
        {['aiService','imageGen','videoGen'].map(k => (
          <div key={k} className="p-3 bg-gray-900 rounded flex items-center justify-between">
            <div className="capitalize">{k}</div>
            <div>
              <button onClick={() => toggle(k)} className={`px-3 py-1 rounded ${settings[k] ? 'bg-green-600' : 'bg-gray-700'}`}>{settings[k] ? 'Enabled' : 'Disabled'}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ProjectWorkspace(){
  const { projectId } = useParams()
  const nav = useNavigate()
  const { project, updateProject, createProject, deleteProject } = useProject(projectId)
  const { createProject: createGlobal, duplicateProject } = useApp()

  useEffect(()=>{
    if (!project && projectId){
      // if project not found, redirect to dashboard
      nav('/')
    }
  },[projectId, project])

  if (!project) return <div>Project not found</div>

  const tabs = ['Script','AI','Characters','Scenes','Storyboard','Generate','Timeline','Exports','Versions','Settings','Integrations']
  const [active, setActive] = useState('Script')

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <aside className="md:col-span-1 bg-gray-900 p-3 rounded text-white">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="font-bold">{project.title}</div>
            <div className="text-sm text-gray-400">{project.description}</div>
          </div>
          <div className="flex flex-col gap-2">
            <button onClick={() => { duplicateProject(project.id); }} className="px-2 py-1 bg-white text-gray-900 rounded">Duplicate</button>
            <button onClick={() => { deleteProject(project.id); nav('/') }} className="px-2 py-1 bg-red-600 rounded">Delete</button>
          </div>
        </div>
        <nav className="flex flex-col gap-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setActive(t)} className={`text-left px-2 py-2 rounded ${active===t ? 'bg-indigo-600' : 'hover:bg-gray-800'}`}>{t}</button>
          ))}
        </nav>
      </aside>

      <section className="md:col-span-3">
        <div className="bg-gray-950 p-4 rounded text-white">
          {active==='Script' && <ScriptEditor project={project} />}
          {active==='AI' && <AIAssist project={project} />}
          {active==='Characters' && <CharactersPanel project={project} />}
          {active==='Scenes' && <ScenesPanel project={project} />}
          {active==='Storyboard' && <Storyboard project={project} />}
          {active==='Generate' && <GenerateVideoPanel project={project} />}
          {active==='Timeline' && <TimelinePanel project={project} />}
          {active==='Exports' && <ExportsPanel project={project} />}
          {active==='Versions' && <VersionsPanel project={project} />}
          {active==='Settings' && (
            <div>
              <h2 className="text-lg font-semibold">Settings</h2>
              <div className="mt-3">
                <label className="block text-sm">Title</label>
                <input value={project.title} onChange={e => updateProject(project.id,{ title: e.target.value })} className="w-full p-2 rounded bg-gray-800" />
                <label className="block mt-2 text-sm">Description</label>
                <textarea value={project.description||''} onChange={e => updateProject(project.id,{ description: e.target.value })} className="w-full p-2 rounded bg-gray-800" />
              </div>
            </div>
          )}
          {active==='Integrations' && <IntegrationsPanel project={project} />}
        </div>
      </section>
    </div>
  )
}
