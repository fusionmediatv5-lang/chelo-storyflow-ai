import React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import Dashboard from './views/Dashboard'
import ProjectWorkspace from './views/ProjectWorkspace'
import Account from './views/Account'
import { AppProvider, useApp } from './state/app'
import Notifications from './components/Notifications'

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}

function Shell() {
  const { user, logout } = useApp()
  const nav = useNavigate()

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Notifications />
      <header className="bg-white border-b">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-bold text-lg">Chelo / StoryFlow</Link>
          <nav className="flex items-center gap-3">
            <Link to="/" className="text-sm">Dashboard</Link>
            {user ? (
              <>
                <Link to="/account" className="text-sm">Account</Link>
                <button onClick={() => { logout(); nav('/') }} className="text-sm text-red-600">Sign out</button>
              </>
            ) : (
              <button onClick={() => nav('/')} className="text-sm">Sign in</button>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/project/:projectId/*" element={<ProjectWorkspace />} />
          <Route path="/account" element={<Account />} />
        </Routes>
      </main>
    </div>
  )
}
