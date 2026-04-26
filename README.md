# 3D Product Model Viewer

A full-stack web application for uploading, managing, and interactively viewing 3D models in the browser. Built by extending Three.js's GLTF viewer into a scalable product catalog system with a Node.js backend and React frontend.

> **Base reference:** Extended from [three-gltf-viewer](https://github.com/DonMcCurdy/three-gltf-viewer) by Don McCurdy.

---

## Features

- **GLB/GLTF rendering** — load and interact with 3D models directly in the browser via Three.js and WebGL
- **Orbit controls** — rotate, zoom, and pan models with mouse/touch
- **Product catalog** — searchable, filterable grid of uploaded models with tags and categories
- **REST API** — Node.js/Express backend with endpoints for uploading and retrieving models
- **Metadata indexing** — SQLite database storing model name, category, tags, and upload timestamp
- **Real-time loading** — selecting a card instantly fetches and renders the model via API integration

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, Three.js, @react-three/fiber, @react-three/drei |
| Backend   | Node.js, Express, multer                        |
| Database  | SQLite (better-sqlite3)                         |
| HTTP      | axios (client), REST (server)                   |

---

## Project Structure

```
3d-product-viewer/
├── server/                 # Node.js backend
│   ├── index.js            # Express server + all API routes
│   ├── database.js         # SQLite connection + schema
│   ├── uploads/            # Uploaded .glb/.gltf files (gitignored)
│   └── models.db           # SQLite database file (gitignored)
│
└── client/                 # React frontend
    └── src/
        ├── App.js                      # Root component — state + layout
        ├── App.css                     # All styles
        └── components/
            ├── ModelViewer.js          # Three.js Canvas + GLTF loader
            ├── ProductCatalog.js       # Model grid + cards
            └── UploadForm.js           # File upload form
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- npm v9+

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/3d-product-viewer.git
cd 3d-product-viewer
```

### 2. Start the backend

```bash
cd server
npm install
npm start
# Server running at http://localhost:4000
```

### 3. Start the frontend

```bash
cd client
npm install
npm start
# App running at http://localhost:3000
```

### 4. Open the app

Navigate to [http://localhost:3000](http://localhost:3000). Upload a `.glb` or `.gltf` file using the **+ Upload Model** button.

---

## API Reference

| Method | Endpoint            | Description                            |
|--------|---------------------|----------------------------------------|
| GET    | `/api/models`       | List all models (supports `?category=` and `?tag=` filters) |
| GET    | `/api/models/:id`   | Get a single model by ID               |
| POST   | `/api/models`       | Upload a new model (multipart/form-data) |
| DELETE | `/api/models/:id`   | Delete a model and its file            |
| GET    | `/uploads/:filename`| Serve the raw .glb/.gltf file          |

### POST /api/models — request body (multipart/form-data)

| Field      | Type   | Required | Description                        |
|------------|--------|----------|------------------------------------|
| `file`     | File   | Yes      | .glb or .gltf file (max 50MB)      |
| `name`     | String | Yes      | Display name e.g. "Damaged Helmet" |
| `category` | String | No       | e.g. "armor", "vehicle"            |
| `tags`     | String | No       | Comma-separated e.g. "metal,scifi" |

---

## Sample Models

Free `.glb` files to test with:

- [Damaged Helmet](https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/DamagedHelmet) — Khronos Group
- [Duck](https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/Duck) — Khronos Group
- [Avocado](https://github.com/KhronosGroup/glTF-Sample-Models/tree/main/2.0/Avocado) — Khronos Group

---

## Resume Mapping

| Resume bullet | Implementation |
|---|---|
| Extended Three.js GLTF viewer | `ModelViewer.js` — `useGLTF` + `@react-three/drei` extending Three.js primitives |
| Scalable 3D product system supporting GLB/GLTF | multer fileFilter accepts both formats; `useGLTF` renders both |
| GLB/GLTF rendering and interaction | `Canvas` + `OrbitControls` — rotate, zoom, pan |
| Node.js REST APIs for uploading and retrieving | `POST /api/models`, `GET /api/models`, `GET /api/models/:id` |
| Metadata with tags, categories, and indexing | SQLite schema with `tags`, `category`, `id PRIMARY KEY AUTOINCREMENT` |
| Connected React frontend with backend services | `axios.get` in `useEffect`, result flows into `useState` → Three.js renders |
| Load and render 3D models in real time | Clicking a card updates state → `useGLTF(url)` fetches + renders without page reload |

---

## License

MIT
