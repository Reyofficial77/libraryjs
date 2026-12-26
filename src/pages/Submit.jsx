import React, { useState } from 'react'
import { PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react'
import { z } from 'zod'

const submissionSchema = z.object({
  name: z.string().min(2, 'Library name must be at least 2 characters'),
  npmPackage: z.string().min(2, 'npm package name is required'),
  category: z.string().min(1, 'Select a category'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  repository: z.string().url('Invalid GitHub repository URL'),
})

export function Submit() {
  const [formData, setFormData] = useState({
    name: '',
    npmPackage: '',
    category: 'frameworks',
    description: '',
    repository: '',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = submissionSchema.safeParse(formData)
    if (!result.success) {
      const fieldErrors = {}
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message
      })
      setErrors(fieldErrors)
      return
    }

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          libraryName: formData.name,
          npmPackageName: formData.npmPackage,
          description: formData.description,
          repositoryUrl: formData.repository,
        }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setErrors({ form: err?.error?.message || 'Failed to submit library.' })
        return
      }
      setSubmitted(true)
    } catch {
      setErrors({ form: 'Unable to connect to the server.' })
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Submit a JavaScript Library</h1>
        <p className="text-sm text-slate-600">
          Add a new open-source library or tool to the LibraryJS directory. Submissions undergo admin curation.
        </p>
      </div>

      {submitted ? (
        <div className="p-8 bg-white border border-emerald-200 rounded-sm text-center space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Library Submitted Successfully!</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Thank you for your contribution. The admin team will review and verify <span className="font-semibold text-slate-900">{formData.name}</span> before publication.
          </p>
          <button
            onClick={() => {
              setSubmitted(false)
              setFormData({ name: '', npmPackage: '', category: 'frameworks', description: '', repository: '' })
            }}
            className="px-6 py-2.5 bg-electric-600 text-white rounded-sm text-sm font-medium hover:bg-electric-700"
          >
            Submit Another Library
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-sm p-6 md:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Library Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. React Router"
                className={`w-full px-3 py-2 text-sm bg-white border rounded-sm focus:outline-none ${
                  errors.name ? 'border-red-500' : 'border-slate-300 focus:border-electric-600'
                }`}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">npm Package Name</label>
              <input
                type="text"
                name="npmPackage"
                value={formData.npmPackage}
                onChange={handleChange}
                placeholder="e.g. react-router-dom"
                className={`w-full px-3 py-2 text-sm bg-white border rounded-sm focus:outline-none ${
                  errors.npmPackage ? 'border-red-500' : 'border-slate-300 focus:border-electric-600'
                }`}
              />
              {errors.npmPackage && <p className="text-xs text-red-500">{errors.npmPackage}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-sm focus:outline-none focus:border-electric-600"
              >
                <option value="frameworks">Frameworks & Meta-Frameworks</option>
                <option value="state-management">State Management</option>
                <option value="styling">Styling & UI</option>
                <option value="utilities">Utilities & Helpers</option>
                <option value="testing">Testing</option>
                <option value="database">Database & ORM</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">GitHub Repository URL</label>
              <input
                type="text"
                name="repository"
                value={formData.repository}
                onChange={handleChange}
                placeholder="https://github.com/owner/repo"
                className={`w-full px-3 py-2 text-sm bg-white border rounded-sm focus:outline-none ${
                  errors.repository ? 'border-red-500' : 'border-slate-300 focus:border-electric-600'
                }`}
              />
              {errors.repository && <p className="text-xs text-red-500">{errors.repository}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Short Description</label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Explain the main features and benefits of this library..."
              className={`w-full px-3 py-2 text-sm bg-white border rounded-sm focus:outline-none ${
                errors.description ? 'border-red-500' : 'border-slate-300 focus:border-electric-600'
              }`}
            />
            {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-electric-600 text-white font-medium rounded-sm hover:bg-electric-700 transition-colors flex items-center justify-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Submit Library</span>
          </button>
          {errors.form && (
            <p className="text-xs text-red-500 text-center flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{errors.form}</span>
            </p>
          )}
        </form>
      )}
    </div>
  )
}
