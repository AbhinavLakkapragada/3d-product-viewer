// ============================================================
// UploadForm.js — Upload a new 3D model
// ============================================================
// This form sends a POST /api/models request with:
//   - The .glb/.gltf file (as multipart/form-data)
//   - name, category, tags (as text fields)
//
// FormData is the browser's built-in way to send files over HTTP.
// multer on the server side receives and saves it.
// ============================================================

import { useState } from 'react'
import axios from 'axios'

function UploadForm({ apiBase, onSuccess }) {

  // Form field state
  const [name,     setName]     = useState('')
  const [category, setCategory] = useState('')
  const [tags,     setTags]     = useState('')
  const [file,     setFile]     = useState(null)

  // Upload progress state
  const [uploading, setUploading] = useState(false)
  const [error,     setError]     = useState(null)

  // ----------------------------------------------------------
  // Handle file input change
  // e.target.files is a FileList — [0] gets the first file
  // ----------------------------------------------------------
  const handleFileChange = (e) => {
    const selected = e.target.files[0]
    if (!selected) return

    // Client-side validation before even hitting the server
    const ext = selected.name.split('.').pop().toLowerCase()
    if (!['glb', 'gltf'].includes(ext)) {
      setError('Only .glb and .gltf files are allowed')
      return
    }

    setFile(selected)
    setError(null)

    // Auto-fill the name field from the filename if empty
    if (!name) {
      const autoName = selected.name
        .replace(/\.(glb|gltf)$/i, '')  // remove extension
        .replace(/[-_]/g, ' ')           // replace dashes/underscores with spaces
        .replace(/\b\w/g, c => c.toUpperCase()) // title case
      setName(autoName)
    }
  }

  // ----------------------------------------------------------
  // Handle form submit — POST to /api/models
  // ----------------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault()  // prevent the browser's default form submit (page reload)

    if (!file) {
      setError('Please select a .glb or .gltf file')
      return
    }
    if (!name.trim()) {
      setError('Please enter a name for the model')
      return
    }

    // FormData is the special object browsers use for file uploads.
    // It becomes multipart/form-data — the format multer expects.
    const formData = new FormData()
    formData.append('file',     file)
    formData.append('name',     name.trim())
    formData.append('category', category.trim() || 'uncategorized')
    formData.append('tags',     tags.trim())

    setUploading(true)
    setError(null)

    try {
      // axios.post sends the FormData to our Express server
      // Note: DO NOT set Content-Type header manually —
      // axios/browser sets it automatically with the correct boundary
      const res = await axios.post(`${apiBase}/api/models`, formData)

      // res.data is the newly created model row from the database
      onSuccess(res.data)

      // Reset the form
      setName('')
      setCategory('')
      setTags('')
      setFile(null)
    } catch (err) {
      console.error('Upload failed:', err)
      setError(err.response?.data?.error || 'Upload failed. Try again.')
    } finally {
      setUploading(false)
    }
  }

  // ----------------------------------------------------------
  // Render
  // ----------------------------------------------------------
  return (
    <div className="upload-form-wrap">
      <form className="upload-form" onSubmit={handleSubmit}>

        <h2 className="upload-title">Upload 3D Model</h2>

        {/* File picker */}
        <div className="form-group">
          <label className="form-label">Model file <span className="required">*</span></label>
          <input
            type="file"
            accept=".glb,.gltf"
            onChange={handleFileChange}
            className="form-file-input"
          />
          {file && (
            <p className="file-info">
              {file.name} — {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          )}
        </div>

        {/* Name */}
        <div className="form-group">
          <label className="form-label">Name <span className="required">*</span></label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Damaged Helmet"
            className="form-input"
          />
        </div>

        {/* Category */}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <input
              type="text"
              value={category}
              onChange={e => setCategory(e.target.value)}
              placeholder="e.g. armor, vehicle"
              className="form-input"
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Tags</label>
            <input
              type="text"
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="e.g. metal, scifi, wearable"
              className="form-input"
            />
          </div>
        </div>

        {/* Error message */}
        {error && <p className="form-error">{error}</p>}

        {/* Submit */}
        <button
          type="submit"
          className="btn-submit"
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Model'}
        </button>

      </form>
    </div>
  )
}

export default UploadForm
