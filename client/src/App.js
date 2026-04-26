// ============================================================
// App.js — Root Component
// ============================================================
// This is the top of the React component tree.
// It owns ALL shared state and passes it down as props.
//
// State lives here because both ProductCatalog AND ModelViewer
// need to know which model is selected — so the state must live
// in their common parent (this file).
// ============================================================

import { useState, useEffect } from 'react'
import axios from 'axios'

import ProductCatalog from './components/ProductCatalog'
import ModelViewer    from './components/ModelViewer'
import UploadForm     from './components/UploadForm'

import './App.css'

// The base URL of our Express backend
const API_BASE = 'http://localhost:4000'

function App() {
  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  // The full list of models fetched from the API
  const [models, setModels] = useState([])

  // The model currently open in the 3D viewer (or null)
  const [selectedModel, setSelectedModel] = useState(null)

  // True while the API fetch is in flight
  const [loading, setLoading] = useState(false)

  // Any error from the API fetch
  const [error, setError] = useState(null)

  // Controls whether the upload form is visible
  const [showUpload, setShowUpload] = useState(false)

  // Filter state — drives the catalog's visible subset
  const [filterCategory, setFilterCategory] = useState('')
  const [filterTag,      setFilterTag]      = useState('')

  // ----------------------------------------------------------
  // EFFECTS
  // useEffect(() => { ... }, []) runs once when the component
  // first mounts — like "on page load". The empty [] means
  // "don't re-run when anything changes, just run once".
  // ----------------------------------------------------------
  useEffect(() => {
    fetchModels()
  }, [])

  // ----------------------------------------------------------
  // DATA FETCHING
  // ----------------------------------------------------------
  const fetchModels = async (category = '', tag = '') => {
    setLoading(true)
    setError(null)

    try {
      // Build query params if filters are active
      const params = {}
      if (category) params.category = category
      if (tag)      params.tag      = tag

      // axios.get calls GET /api/models on our Express server
      // The second argument { params } adds ?category=armor to the URL
      const res = await axios.get(`${API_BASE}/api/models`, { params })

      // res.data is the JSON array Express sent back
      setModels(res.data)
    } catch (err) {
      console.error('Failed to fetch models:', err)
      setError('Could not load models. Is the backend running on port 4000?')
    } finally {
      // finally runs whether the try succeeded or the catch ran
      setLoading(false)
    }
  }

  // ----------------------------------------------------------
  // HANDLERS
  // ----------------------------------------------------------

  // Called by ProductCatalog when user clicks a card
  const handleSelectModel = (model) => {
    setSelectedModel(model)
  }

  // Called by UploadForm after a successful upload
  // We add the new model to the list without re-fetching everything
  const handleUploadSuccess = (newModel) => {
    setModels(prev => [newModel, ...prev])
    setShowUpload(false)
  }

  // Called when filter inputs change
  const handleFilter = (category, tag) => {
    setFilterCategory(category)
    setFilterTag(tag)
    fetchModels(category, tag)
  }

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------
  return (
    <div className="app">

      {/* ---- Header ---- */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">3D Product Viewer</h1>
          <span className="model-count">{models.length} models</span>
        </div>
        <button
          className="btn-upload"
          onClick={() => setShowUpload(v => !v)}
        >
          {showUpload ? 'Cancel' : '+ Upload Model'}
        </button>
      </header>

      {/* ---- Upload Form (conditionally shown) ---- */}
      {showUpload && (
        <UploadForm
          apiBase={API_BASE}
          onSuccess={handleUploadSuccess}
        />
      )}

      {/* ---- Main Layout: Catalog left, Viewer right ---- */}
      <main className="app-main">

        {/* Left column — catalog + filters */}
        <aside className="catalog-panel">
          <FilterBar
            category={filterCategory}
            tag={filterTag}
            onChange={handleFilter}
          />

          {loading && <p className="status-msg">Loading models...</p>}
          {error   && <p className="status-msg error">{error}</p>}

          {!loading && !error && (
            <ProductCatalog
              models={models}
              selectedModel={selectedModel}
              onSelect={handleSelectModel}
            />
          )}
        </aside>

        {/* Right column — 3D viewer */}
        <section className="viewer-panel">
          <ModelViewer
            model={selectedModel}
            apiBase={API_BASE}
          />
        </section>

      </main>
    </div>
  )
}

// ----------------------------------------------------------
// FilterBar — small inline component for category/tag filters
// ----------------------------------------------------------
function FilterBar({ category, tag, onChange }) {
  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="Filter by category..."
        value={category}
        onChange={e => onChange(e.target.value, tag)}
        className="filter-input"
      />
      <input
        type="text"
        placeholder="Filter by tag..."
        value={tag}
        onChange={e => onChange(category, e.target.value)}
        className="filter-input"
      />
    </div>
  )
}

export default App
