import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Star, Download, ExternalLink, GitBranch, Copy, Check, ArrowLeft, ShieldCheck, Calendar, User, Tag } from 'lucide-react'

export function Detail() {
  const { slug } = useParams()
  const [copied, setCopied] = useState(false)
  const [library, setLibrary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadLibrary() {
      try {
        const res = await fetch(`/api/libraries/${slug}`)
        if (!res.ok) {
          setError('not_found')
          return
        }
        const json = await res.json()
        setLibrary(json.data)
      } catch (err) {
        console.error('Failed to load library detail:', err)
        setError('failed')
      } finally {
        setLoading(false)
      }
    }
    loadLibrary()
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500">
        Loading library details from database...
      </div>
    )
  }

  if (error || !library) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Library Not Found</h1>
        <p className="text-slate-600 text-sm">The library you are looking for does not exist in the LibraryJS directory.</p>
        <Link to="/explore" className="inline-block px-4 py-2 bg-electric-600 text-white rounded-sm text-sm font-medium">
          Back to Catalog
        </Link>
      </div>
    )
  }

  const installCommand = `npm i ${library.npmPackageName || library.slug}`
  const ext = library.externalMetadata || {}
  const stars = ext.githubStars
  const downloads = ext.npmDownloads

  const handleCopy = () => {
    navigator.clipboard.writeText(installCommand)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8"
    >
      {/* Back button */}
      <Link to="/explore" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-electric-600 font-medium animate-fade-in-up">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Exploration</span>
      </Link>

      {/* Header Info */}
      <div className="bg-white border border-slate-200 rounded-sm p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-4xl font-bold text-slate-900">{library.name}</h1>
              {library.latestVersion && (
                <span className="text-xs font-mono px-2.5 py-1 bg-electric-50 text-electric-700 border border-electric-100 rounded-sm font-medium">
                  v{library.latestVersion}
                </span>
              )}
            </div>
            <p className="text-base text-slate-600 max-w-2xl">{library.shortDescription}</p>
          </div>

          <div className="flex items-center gap-3">
            {library.websiteUrl && (
              <a
                href={library.websiteUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-sm text-sm font-medium hover:bg-slate-50 flex items-center gap-1.5"
              >
                <span>Website</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {library.repositoryUrl && (
              <a
                href={library.repositoryUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-slate-900 text-white rounded-sm text-sm font-medium hover:bg-slate-800 flex items-center gap-1.5"
              >
                <GitBranch className="w-4 h-4" />
                <span>GitHub</span>
              </a>
            )}
          </div>
        </div>

        {/* Install Box */}
        <div className="space-y-2 pt-4 border-t border-slate-100">
          <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Installation</label>
          <div className="flex items-center justify-between bg-slate-900 text-slate-100 px-4 py-3 rounded-sm font-mono text-sm">
            <span className="text-electric-400">$ {installCommand}</span>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs rounded text-slate-200 flex items-center gap-1.5 transition-interactive"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">About {library.name}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {library.description || library.shortDescription}
            </p>
            {library.tags && library.tags.length > 0 && (
              <div className="space-y-2 pt-2">
                <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {library.tags.map((tag) => (
                    <span key={tag.id} className="text-xs px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-700 rounded-sm font-mono flex items-center gap-1">
                      <Tag className="w-3 h-3 text-electric-600" />
                      <span>{tag.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Metadata */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-sm p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Metrics & Info</h2>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-500 fill-amber-500" /> GitHub Stars</span>
                <span className="font-mono font-semibold text-slate-900">{stars != null ? stars.toLocaleString() : 'N/A'}</span>
              </li>
              <li className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="flex items-center gap-2"><Download className="w-4 h-4 text-electric-600" /> npm Downloads</span>
                <span className="font-mono font-semibold text-slate-900">{downloads != null ? downloads.toLocaleString() : 'N/A'}</span>
              </li>
              <li className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" /> License</span>
                <span className="font-mono font-semibold text-slate-900">{library.license || 'N/A'}</span>
              </li>
              <li className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-slate-400" /> Last Synced</span>
                <span className="font-mono text-xs text-slate-700">{ext.syncedAt ? new Date(ext.syncedAt).toLocaleDateString('en-US') : 'Not yet available'}</span>
              </li>
              <li className="flex items-center justify-between">
                <span className="flex items-center gap-2"><User className="w-4 h-4 text-slate-400" /> npm Package</span>
                <code className="text-xs bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200 font-mono text-slate-800">{library.npmPackageName || 'N/A'}</code>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
