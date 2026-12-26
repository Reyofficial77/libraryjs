import React, { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Search, Star, Download, Filter, SlidersHorizontal } from 'lucide-react'

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryParam = searchParams.get('q') || ''
  const categoryParam = searchParams.get('category') || ''

  const [search, setSearch] = useState(queryParam)
  const [selectedCategory, setSelectedCategory] = useState(categoryParam)
  const [sortBy, setSortBy] = useState('github_stars')
  const [categories, setCategories] = useState([])
  const [libraries, setLibraries] = useState([])
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState({ total: 0 })

  useEffect(() => {
    setSearch(queryParam)
  }, [queryParam])

  useEffect(() => {
    setSelectedCategory(categoryParam)
  }, [categoryParam])

  // Load categories
  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((json) => {
        if (json.data) setCategories(json.data)
      })
      .catch((err) => console.error('Failed to load categories:', err))
  }, [])

  // Load libraries
  useEffect(() => {
    async function loadLibraries() {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (search) params.set('q', search)
        if (selectedCategory) params.set('category', selectedCategory)
        if (sortBy) params.set('sort', sortBy)
        params.set('limit', '50')

        const res = await fetch(`/api/libraries?${params.toString()}`)
        const json = await res.json()
        if (json.data) {
          setLibraries(json.data)
          setMeta(json.meta || { total: json.data.length })
        }
      } catch (err) {
        console.error('Failed to load libraries:', err)
      } finally {
        setLoading(false)
      }
    }
    loadLibraries()
  }, [search, selectedCategory, sortBy])

  const handleCategoryChange = (slug) => {
    setSelectedCategory(slug)
    const newParams = new URLSearchParams(searchParams)
    if (!slug) {
      newParams.delete('category')
    } else {
      newParams.set('category', slug)
    }
    setSearchParams(newParams)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Explore the Catalog</h1>
        <p className="text-sm text-slate-600">
          Find the best JavaScript libraries stored in the LibraryJS database.
        </p>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, description..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-electric-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <SlidersHorizontal className="w-4 h-4 text-slate-500" />
          <span className="text-xs text-slate-600 font-medium">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs py-2 px-3 bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-electric-600"
          >
            <option value="github_stars">GitHub Stars (Most)</option>
            <option value="name">Name (A-Z)</option>
            <option value="recently_added">Recently Added</option>
          </select>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Categories */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-electric-600" />
            <span>Categories</span>
          </h3>
          <div className="space-y-1">
            <button
              onClick={() => handleCategoryChange('')}
              className={`w-full text-left px-3 py-2 text-sm font-medium rounded-sm transition-interactive flex items-center justify-between ${
                !selectedCategory
                  ? 'bg-electric-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>All Categories</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`w-full text-left px-3 py-2 text-sm font-medium rounded-sm transition-interactive flex items-center justify-between ${
                  selectedCategory === cat.slug
                    ? 'bg-electric-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                  selectedCategory === cat.slug ? 'bg-electric-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {cat.count || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        <div className="lg:col-span-3 space-y-4">
          <div className="text-xs text-slate-500 font-mono">
            {loading ? 'Loading data...' : `Showing ${libraries.length} libraries (Total: ${meta.total})`}
          </div>

          {!loading && libraries.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-sm space-y-3">
              <p className="text-slate-600 font-medium">No libraries found.</p>
              <p className="text-xs text-slate-500">Try a different search keyword or reset category filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {libraries.map((lib, i) => (
                <motion.div
                  key={lib.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, delay: Math.min(i * 0.03, 0.3) }}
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
                      <code className="text-xs bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-700 font-mono truncate max-w-[180px]">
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
        </div>
      </div>
    </div>
  )
}
