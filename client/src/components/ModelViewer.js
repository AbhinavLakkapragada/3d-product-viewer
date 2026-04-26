// ============================================================
// ModelViewer.js — Three.js 3D Renderer
// ============================================================
// This component renders a .glb or .gltf file in the browser
// using Three.js via the @react-three/fiber library.
//
// Key concepts used here:
//   Canvas         — the WebGL drawing surface (like a <canvas> tag)
//   useGLTF        — hook that loads a .glb file from a URL
//   OrbitControls  — lets the user rotate/zoom/pan with mouse
//   Environment    — adds realistic lighting from an HDR image
//   Suspense       — React's way of showing a fallback while
//                    the 3D model is still loading
// ============================================================

import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF, OrbitControls, Environment, Center, Html } from '@react-three/drei'

// ----------------------------------------------------------
// GLTFModel — loads and displays a single .glb file
// This is a separate component because useGLTF must be inside
// a <Canvas> and we need Suspense to handle its loading state.
// ----------------------------------------------------------
function GLTFModel({ url }) {
  // useGLTF fetches the file at `url` and returns a scene object.
  // This is the "Extended from Three.js" part of your resume —
  // drei's useGLTF wraps Three.js's GLTFLoader under the hood.
  const { scene } = useGLTF(url)

  return (
    // Center automatically positions the model in the middle of
    // the scene regardless of its original coordinate offset
    <Center>
      {/* primitive lets us drop a raw Three.js object into the React tree */}
      <primitive
        object={scene}
        dispose={null}  // don't auto-dispose — let React manage lifecycle
      />
    </Center>
  )
}

// ----------------------------------------------------------
// ModelViewer — the main exported component
// ----------------------------------------------------------
function ModelViewer({ model, apiBase }) {

  // If no model is selected, show a placeholder
  if (!model) {
    return (
      <div className="viewer-empty">
        <div className="viewer-empty-icon">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect x="8" y="14" width="32" height="24" rx="3" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M24 14V8M16 8h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <path d="M16 26l5 5 11-11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.4"/>
          </svg>
        </div>
        <p className="viewer-empty-text">Select a model to view it in 3D</p>
        <p className="viewer-empty-sub">Click any card in the catalog</p>
      </div>
    )
  }

  // Construct the URL to fetch the .glb file from Express
  // Express serves /uploads as static files (configured in index.js)
  const modelUrl = `${apiBase}/uploads/${model.filename}`

  return (
    <div className="viewer-container">

      {/* Model info bar at the top */}
      <div className="viewer-info">
        <span className="viewer-model-name">{model.name}</span>
        <span className="viewer-model-meta">
          {model.category}
          {model.tags && ` · ${model.tags}`}
        </span>
      </div>

      {/* The 3D Canvas — this is where Three.js renders */}
      <Canvas
        className="viewer-canvas"
        camera={{
          position: [0, 0, 5],  // camera starts 5 units away from center
          fov: 45               // field of view in degrees
        }}
        style={{ background: '#1a1a2e' }}
      >
        {/* Lighting — ambient fills the whole scene evenly */}
        <ambientLight intensity={0.5} />

        {/* Directional light = sunlight from one direction */}
        <directionalLight position={[10, 10, 5]} intensity={1} />

        {/* Environment adds realistic reflections from a preset HDR */}
        <Environment preset="city" />

        {/* Suspense shows a loading indicator while useGLTF fetches */}
        <Suspense fallback={<LoadingIndicator />}>
          <GLTFModel url={modelUrl} />
        </Suspense>

        {/* OrbitControls — mouse drag to rotate, scroll to zoom */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          autoRotate={false}
        />
      </Canvas>

      {/* Controls hint */}
      <div className="viewer-hint">
        Drag to rotate · Scroll to zoom · Right-click to pan
      </div>
    </div>
  )
}

// ----------------------------------------------------------
// LoadingIndicator — shown inside the Canvas while model loads
// Html from drei lets us put HTML elements inside a 3D Canvas
// ----------------------------------------------------------
function LoadingIndicator() {
  return (
    <Html center>
      <div style={{
        color: '#fff',
        fontSize: '13px',
        fontFamily: 'sans-serif',
        textAlign: 'center',
        opacity: 0.7
      }}>
        Loading model...
      </div>
    </Html>
  )
}

export default ModelViewer
