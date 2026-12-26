import React, { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { LayoutDashboard, Inbox, BookOpen, Layers, Users, Activity, LogOut } from 'lucide-react'

async function apiFetch(path, init = {}) {
  const res = await fetch(path, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...init })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json?.error?.message || `Request failed (${res.status})`)
  return json
}

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'submissions', label: 'Submissions', icon: Inbox },
  { id: 'libraries', label: 'Libraries', icon: BookOpen },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'traffic', label: 'Traffic', icon: Activity },
]

function StatCard({ icon: Icon, label, value }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 bg-white border border-slate-200 rounded-sm"
    >
      <div className="flex items-center gap-2 text-slate-500">
        <Icon className="w-4 h-4" />
        <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-bold text-electric-600">{value}</div>
    </motion.div>
  )
}

export function Dashboard() {
  const [user, setUser] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [submissions, setSubmissions] = useState([])
  const [libraries, setLibraries] = useState([])
  const [categories, setCategories] = useState([])
  const [usersList, setUsersList] = useState([])
  const [trafficPaths, setTrafficPaths] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/api/auth/me')
      .then((json) => setUser(json.data))
      .catch(() => setUser(null))
  }, [])

  useEffect(() => {
    if (!user) return
    if (activeTab === 'overview' || activeTab === 'traffic') {
      apiFetch('/api/admin/stats')
        .then((json) => {
          setStats(json.data)
          if (json.data?.topPaths) setTrafficPaths(json.data.topPaths)
        })
        .catch((err) => setError(err.message))
    }
  }, [user, activeTab])

  useEffect(() => {
    if (!user || activeTab !== 'submissions') return
    apiFetch('/api/admin/submissions').then((json) => setSubmissions(json.data || [])).catch((err) => setError(err.message))
  }, [user, activeTab])

  useEffect(() => {
    if (!user || activeTab !== 'libraries') return
    apiFetch('/api/admin/libraries').then((json) => setLibraries(json.data || [])).catch((err) => setError(err.message))
  }, [user, activeTab])

  useEffect(() => {
    if (!user || activeTab !== 'categories') return
    apiFetch('/api/admin/categories').then((json) => setCategories(json.data || [])).catch((err) => setError(err.message))
  }, [user, activeTab])

  useEffect(() => {
    if (!user || activeTab !== 'users') return
    apiFetch('/api/admin/users').then((json) => setUsersList(json.data || [])).catch((err) => setError(err.message))
  }, [user, activeTab])

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    setUser(null)
  }

  const fmt = (n) => (n == null ? '—' : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n))

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <StatCard icon={BookOpen} label="Libraries" value={fmt(stats?.libraries)} />
            <StatCard icon={Layers} label="Categories" value={fmt(stats?.categories)} />
            <StatCard icon={Inbox} label="Pending Submissions" value={fmt(stats?.pendingSubmissions)} />
            <StatCard icon={Users} label="Users" value={fmt(stats?.totalUsers)} />
            <StatCard icon={Activity} label="Page Views" value={fmt(stats?.totalPageViews)} />
          </motion.div>
        )

      case 'submissions':
        return (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {submissions.length === 0 && <p className="text-sm text-slate-500">No submissions yet.</p>}
            {submissions.map((sub) => (
              <div key={sub.id} className="p-4 bg-white border border-slate-200 rounded-sm flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900">{sub.libraryName}</div>
                  <div className="text-xs text-slate-500">{sub.npmPackageName || 'No npm package'}</div>
                  <p className="text-sm text-slate-600">{sub.description}</p>
                  {sub.categoryName && <div className="text-xs text-slate-500">Category: {sub.categoryName}</div>}
                  {sub.adminNote && <div className="text-xs text-slate-500 italic">Note: {sub.adminNote}</div>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded border ${
                    sub.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : sub.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                  }`}>{sub.status}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => apiFetch(`/api/admin/submissions/${sub.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'approved' }) })
                        .then(() => apiFetch('/api/admin/submissions').then((j) => setSubmissions(j.data || [])))
                        .catch((err) => setError(err.message))}
                      className="text-xs px-2.5 py-1 bg-emerald-600 text-white rounded-sm hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => apiFetch(`/api/admin/submissions/${sub.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'rejected' }) })
                        .then(() => apiFetch('/api/admin/submissions').then((j) => setSubmissions(j.data || [])))
                        .catch((err) => setError(err.message))}
                      className="text-xs px-2.5 py-1 bg-red-600 text-white rounded-sm hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )

      case 'libraries':
        return (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {libraries.length === 0 && <p className="text-sm text-slate-500">No libraries yet.</p>}
            {libraries.map((lib) => (
              <div key={lib.id} className="p-4 bg-white border border-slate-200 rounded-sm flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">{lib.name}</div>
                  <div className="text-xs text-slate-500">
                    {lib.npmPackageName || '—'} · v{lib.latestVersion || '—'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {lib.isFeatured && <span className="text-xs px-2 py-0.5 bg-electric-50 text-electric-700 border border-electric-100 rounded-sm">Featured</span>}
                  <span className={`text-xs px-2 py-0.5 rounded border ${
                    lib.status === 'published' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : lib.status === 'archived' ? 'bg-slate-50 text-slate-600 border-slate-200'
                    : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>{lib.status}</span>
                </div>
              </div>
            ))}
          </motion.div>
        )

      case 'categories':
        return (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {categories.length === 0 && <p className="text-sm text-slate-500">No categories yet.</p>}
            {categories.map((cat) => (
              <div key={cat.id} className="p-4 bg-white border border-slate-200 rounded-sm flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">{cat.name}</div>
                  <div className="text-xs text-slate-500 font-mono">{cat.slug}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded border ${
                  cat.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}>{cat.isActive ? 'Active' : 'Inactive'}</span>
              </div>
            ))}
          </motion.div>
        )

      case 'users':
        return (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            {usersList.length === 0 && <p className="text-sm text-slate-500">No users yet.</p>}
            {usersList.map((u) => (
              <div key={u.id} className="p-4 bg-white border border-slate-200 rounded-sm flex items-center justify-between gap-4">
                <div>
                  <div className="font-semibold text-slate-900">{u.email}</div>
                  <div className="text-xs text-slate-500">{u.displayName || '—'}</div>
                </div>
                <span className="text-xs px-2 py-0.5 bg-electric-50 text-electric-700 border border-electric-100 rounded-sm">{u.role}</span>
              </div>
            ))}
          </motion.div>
        )

      case 'traffic':
        return (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard icon={Activity} label="Total Page Views" value={fmt(stats?.totalPageViews)} />
              <StatCard icon={BookOpen} label="Published Libraries" value={fmt(stats?.libraries)} />
            </div>
            <div className="p-5 bg-white border border-slate-200 rounded-sm">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Top Pages</h3>
              {trafficPaths.length === 0 ? (
                <p className="text-sm text-slate-500">No page views recorded yet.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-slate-500 border-b border-slate-200">
                      <th className="text-left py-2 font-medium">Path</th>
                      <th className="text-right py-2 font-medium">Views</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trafficPaths.map((p) => (
                      <tr key={p.path} className="border-b border-slate-100 last:border-0">
                        <td className="py-2 text-slate-700 font-mono text-xs">{p.path}</td>
                        <td className="py-2 text-right text-slate-900">{p.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-electric-600" />
            <h1 className="text-lg font-bold text-slate-900">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600 hidden sm:inline">{user.email}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-electric-600"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-electric-600 text-electric-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-sm text-sm text-red-700">
            {error}
          </div>
        )}
        {renderTab()}
      </main>
    </div>
  )
}
