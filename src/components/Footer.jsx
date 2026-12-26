import React from 'react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="bg-slate-50 border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-lg text-slate-900">
              <div className="w-6 h-6 bg-electric-600 text-white flex items-center justify-center font-mono text-sm rounded-sm">
                JS
              </div>
              <span>Library<span className="text-electric-600">JS</span></span>
            </div>
            <p className="text-sm text-slate-600 max-w-sm">
              The most complete open-source JavaScript ecosystem directory for developers. Curated libraries, frameworks, and high-quality tools.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/explore?category=frameworks" className="hover:text-electric-600 transition-colors">Frameworks</Link></li>
              <li><Link to="/explore?category=styling" className="hover:text-electric-600 transition-colors">Styling & UI</Link></li>
              <li><Link to="/explore?category=database" className="hover:text-electric-600 transition-colors">Database & ORM</Link></li>
              <li><Link to="/explore?category=utilities" className="hover:text-electric-600 transition-colors">Utilities</Link></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">Administration</h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link to="/dashboard" className="hover:text-electric-600 transition-colors">Admin Dashboard</Link></li>
              <li><Link to="/login" className="hover:text-electric-600 transition-colors">Admin Login</Link></li>
              <li><a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-electric-600 transition-colors">GitHub Repository</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} LibraryJS. Built with React, Vite, Tailwind CSS, and Motion.</p>
          <p className="mt-2 sm:mt-0">Powered by the open-source JavaScript ecosystem.</p>
        </div>
      </div>
    </footer>
  )
}
