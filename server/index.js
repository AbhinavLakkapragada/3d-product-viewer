// ============================================================
// index.js — 3D Product Model Viewer — Express Backend
// ============================================================
// What this file does:
//   1. Creates an Express web server on port 4000
//   2. Sets up middleware (CORS, JSON parsing, file uploads)
//   3. Connects to SQLite database
//   4. Defines 4 REST API routes
//   5. Serves uploaded .glb/.gltf files as static assets
// ============================================================

const express = require('express')
const cors    = require('cors')
const multer  = require('multer')
const path    = require('path')
const fs      = require('fs')
const db      = require('./database')

const app  = express()
const PORT = 4000

// ------------------------------------------------------------
// MIDDLEWARE
// Middleware = functions that run on EVERY request before your
// route handlers. Think of them as a pipeline each request
// passes through.
// ------------------------------------------------------------

// CORS: Allows your React app (port 3000) to call this server
// (port 4000). Browsers block cross-origin requests by default.
app.use(cors())

// JSON parser: Lets Express read JSON bodies from POST requests
app.use(express.json())

// Static file serving: Any file in /uploads is accessible at
// http://localhost:4000/uploads/filename.glb
// This is how Three.js fetches the actual 3D model files.
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ------------------------------------------------------------
// MULTER — File Upload Configuration
// multer handles multipart/form-data (the format browsers use
// when uploading files). We configure WHERE to save files and
// WHAT to name them.
// ------------------------------------------------------------

const storage = multer.diskStorage({
  // Where to save uploaded files
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads'))
  },

  // What to name them — we prefix with a timestamp so two files
  // named "helmet.glb" don't overwrite each other
  filename: (req, file, cb) => {
    const timestamp = Date.now()
    const safeName  = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${timestamp}-${safeName}`)
  }
})

// Filter: only accept .glb and .gltf files
const fileFilter = (req, file, cb) => {
  const allowed = ['.glb', '.gltf']
  const ext     = path.extname(file.originalname).toLowerCase()
  if (allowed.includes(ext)) {
    cb(null, true)   // accept the file
  } else {
    cb(new Error('Only .glb and .gltf files are allowed'), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB max
})

// ============================================================
// ROUTES
// ============================================================

// ------------------------------------------------------------
// GET /api/models
// Returns a list of all 3D models stored in the database.
// Supports optional query params for filtering:
//   ?category=armor
//   ?tag=metal
// ------------------------------------------------------------
app.get('/api/models', (req, res) => {
  const { category, tag } = req.query

  let query  = 'SELECT * FROM models'
  const params = []

  // Build WHERE clause dynamically based on query params
  const conditions = []

  if (category) {
    conditions.push('category = ?')
    params.push(category)
  }

  if (tag) {
    // tags are stored as comma-separated string e.g. "metal,armor,wearable"
    // LIKE '%metal%' finds rows where the tag appears anywhere in the string
    conditions.push("tags LIKE ?")
    params.push(`%${tag}%`)
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ')
  }

  query += ' ORDER BY uploadedAt DESC'

  try {
    const models = db.prepare(query).all(...params)
    res.json(models)
  } catch (err) {
    console.error('GET /api/models error:', err)
    res.status(500).json({ error: 'Failed to fetch models' })
  }
})

// ------------------------------------------------------------
// GET /api/models/:id
// Returns a single model by its ID.
// The :id part is a URL parameter — Express puts it in req.params
// ------------------------------------------------------------
app.get('/api/models/:id', (req, res) => {
  const { id } = req.params

  try {
    const model = db.prepare('SELECT * FROM models WHERE id = ?').get(id)

    if (!model) {
      return res.status(404).json({ error: 'Model not found' })
    }

    res.json(model)
  } catch (err) {
    console.error('GET /api/models/:id error:', err)
    res.status(500).json({ error: 'Failed to fetch model' })
  }
})

// ------------------------------------------------------------
// POST /api/models
// Uploads a new 3D model + its metadata.
// The request must be multipart/form-data containing:
//   - file:     the .glb or .gltf file
//   - name:     display name  e.g. "Helmet"
//   - category: e.g. "armor"
//   - tags:     comma-separated e.g. "metal,wearable"
// ------------------------------------------------------------
app.post('/api/models', upload.single('file'), (req, res) => {
  // upload.single('file') runs multer before this handler.
  // If it succeeds, req.file has file info and req.body has text fields.

  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' })
  }

  const { name, category, tags } = req.body

  if (!name) {
    // If validation fails, delete the uploaded file to avoid orphans
    fs.unlinkSync(req.file.path)
    return res.status(400).json({ error: 'name is required' })
  }

  try {
    const stmt = db.prepare(`
      INSERT INTO models (name, filename, category, tags, uploadedAt)
      VALUES (?, ?, ?, ?, ?)
    `)

    const result = stmt.run(
      name,
      req.file.filename,             // the timestamped filename multer created
      category || 'uncategorized',
      tags     || '',
      new Date().toISOString()
    )

    // Fetch the newly created row to return it to the client
    const newModel = db.prepare('SELECT * FROM models WHERE id = ?').get(result.lastInsertRowid)

    res.status(201).json(newModel)   // 201 = Created (not 200)
  } catch (err) {
    console.error('POST /api/models error:', err)
    // Clean up the uploaded file if DB insert fails
    if (req.file) fs.unlinkSync(req.file.path)
    res.status(500).json({ error: 'Failed to save model' })
  }
})

// ------------------------------------------------------------
// DELETE /api/models/:id
// Deletes a model from the database AND removes the file.
// ------------------------------------------------------------
app.delete('/api/models/:id', (req, res) => {
  const { id } = req.params

  try {
    const model = db.prepare('SELECT * FROM models WHERE id = ?').get(id)

    if (!model) {
      return res.status(404).json({ error: 'Model not found' })
    }

    // Delete from database first
    db.prepare('DELETE FROM models WHERE id = ?').run(id)

    // Then delete the actual file from disk
    const filePath = path.join(__dirname, 'uploads', model.filename)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    res.json({ message: 'Model deleted', id })
  } catch (err) {
    console.error('DELETE /api/models/:id error:', err)
    res.status(500).json({ error: 'Failed to delete model' })
  }
})

// ------------------------------------------------------------
// START SERVER
// ------------------------------------------------------------
app.listen(PORT, () => {
  console.log(`
  ✓ 3D Product Viewer — Backend running
  ✓ API:     http://localhost:${PORT}/api/models
  ✓ Uploads: http://localhost:${PORT}/uploads/<filename>
  `)
})
