import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { Search, ArrowRight, Star, Download, ShieldCheck, Zap, Layers } from 'lucide-react'

export function Home() {
  const [categories, setCategories] = useState([])
  const [featuredLibraries, setFeaturedLibraries] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    async function loadData() {
      try {
        const [catRes, libRes] = await Promise.all([
          fetch('/api/categories'),
          fetch('/api/libraries?limit=6')
        ])
        const catJson = await catRes.json()
        const libJson = await libRes.json()
        if (catJson.data) setCategories(catJson.data)
        if (libJson.data) setFeaturedLibraries(libJson.data)
      } catch (err) {
        console.error('Failed to load home data:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleCategoryClick = (slug) => {
    navigate(`/explore?category=${slug}`)
  }

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="bg-slate-50 border-b border-slate-200 py-16 md:py-24 px-4 text-center overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-electric-50 text-electric-700 text-xs font-medium rounded-sm border border-electric-100"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>JavaScript Ecosystem Directory v1.0</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.05 }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900"
          >
            Discover the Best JavaScript Libraries & <span className="text-electric-600">Tools</span> for Your Project
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.1 }}
            className="text-base md:text-lg text-slate-600 max-w-2xl mx-auto"
          >
            Curated, verified open-source libraries, frameworks, state management, and utilities for modern developers.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.15 }}
            className="flex flex-wrap items-center justify-center gap-4 pt-4"
          >
            <Link
              to="/explore"
              className="px-6 py-3 bg-electric-600 text-white font-medium rounded-sm hover:bg-electric-700 hover:-translate-y-0.5 active:translate-y-0 transition-interactive flex items-center gap-2"
            >
              <span>Explore Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="px-6 py-3 bg-white text-slate-700 font-medium border border-slate-300 rounded-sm hover:bg-slate-50 hover:-translate-y-0.5 active:translate-y-0 transition-interactive"
            >
              Admin Login
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-electric-600" />
            <span>Popular Categories</span>
          </h2>
          <Link to="/explore" className="text-sm font-medium text-electric-600 hover:underline">
            View All &rarr;
          </Link>
        </div>
        {loading ? (
          <div className="text-center py-12 text-slate-500 animate-pulse-soft">Loading data from database...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.button
                key={cat.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.1 + i * 0.03 }}
                onClick={() => handleCategoryClick(cat.slug)}
                className="p-5 bg-white border border-slate-200 rounded-sm text-left hover:border-electric-600 hover:-translate-y-0.5 transition-interactive group flex flex-col justify-between h-32"
              >
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-electric-600 transition-colors">
                    {cat.name}
                  </h3>
                </div>
                <span className="text-xs text-slate-500 font-mono">
                  {cat.count || 0} Libraries
                </span>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* Featured Libraries */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-electric-600" />
            <span>Featured & Recent Libraries</span>
          </h2>
          <Link to="/explore" className="text-sm font-medium text-electric-600 hover:underline">
            Full Exploration &rarr;
          </Link>
        </div>
        {loading ? (
          <div className="text-center py-12 text-slate-500 animate-pulse-soft">Loading data from database...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredLibraries.map((lib, i) => (
              <motion.div
                key={lib.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.1 + i * 0.04 }}
                className="p-6 bg-white border border-slate-200 rounded-sm flex flex-col justify-between space-y-4 hover:border-slate-400 hover:-translate-y-0.5 transition-interactive"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <Link to={`/library/${lib.slug}`} className="font-bold text-lg text-slate-900 hover:text-electric-600">
                      {lib.name}
                    </Link>
                    {lib.latestVersion && (
                      <span className="text-xs font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded-sm">
                        v{lib.latestVersion}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">
                    {lib.shortDescription}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {lib.githubStars ? lib.githubStars.toLocaleString() : 'N/A'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Download className="w-3.5 h-3.5 text-slate-400" />
                      {lib.npmDownloads ? `${lib.npmDownloads.toLocaleString()}/mo` : 'N/A'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <code className="text-xs bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-700 font-mono truncate max-w-[200px]">
                      npm i {lib.npmPackageName || lib.name.toLowerCase()}
                    </code>
                    <Link
                      to={`/library/${lib.slug}`}
                      className="text-xs font-medium text-electric-600 hover:underline"
                    >
                      Details &rarr;
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
