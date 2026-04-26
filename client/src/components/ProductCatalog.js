// ============================================================
// ProductCatalog.js — Model Grid / Catalog
// ============================================================
// Renders all 3D models as clickable cards in a grid.
// Highlights the currently selected card.
// Shows a placeholder when the list is empty.
// ============================================================

function ProductCatalog({ models, selectedModel, onSelect }) {

  if (models.length === 0) {
    return (
      <div className="catalog-empty">
        <p>No models yet.</p>
        <p className="catalog-empty-sub">Upload a .glb or .gltf file to get started.</p>
      </div>
    )
  }

  return (
    <div className="catalog-grid">
      {models.map(model => (
        <ProductCard
          key={model.id}
          model={model}
          isSelected={selectedModel?.id === model.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

// ----------------------------------------------------------
// ProductCard — a single model card
// ----------------------------------------------------------
function ProductCard({ model, isSelected, onSelect }) {

  // Format the upload date into something readable
  const date = new Date(model.uploadedAt).toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
    year:  'numeric'
  })

  // Split tags string into an array for rendering individual badges
  const tags = model.tags
    ? model.tags.split(',').map(t => t.trim()).filter(Boolean)
    : []

  return (
    <div
      className={`product-card ${isSelected ? 'product-card--selected' : ''}`}
      onClick={() => onSelect(model)}  // this is the click handler from the architecture
    >
      {/* 3D model thumbnail placeholder */}
      <div className="card-thumb">
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path
            d="M16 4L28 10V22L16 28L4 22V10L16 4Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
            opacity={isSelected ? 1 : 0.5}
          />
          <path
            d="M16 4V28M4 10l12 6 12-6"
            stroke="currentColor"
            strokeWidth="1.2"
            opacity={isSelected ? 1 : 0.5}
          />
        </svg>
        <span className="card-format">
          {model.filename.split('.').pop().toUpperCase()}
        </span>
      </div>

      {/* Card content */}
      <div className="card-body">
        <p className="card-name">{model.name}</p>

        <p className="card-category">{model.category}</p>

        {/* Tag badges */}
        {tags.length > 0 && (
          <div className="card-tags">
            {tags.slice(0, 3).map(tag => (
              <span key={tag} className="tag-badge">{tag}</span>
            ))}
            {tags.length > 3 && (
              <span className="tag-badge tag-badge--more">+{tags.length - 3}</span>
            )}
          </div>
        )}

        <p className="card-date">{date}</p>
      </div>

      {/* Selected indicator */}
      {isSelected && <div className="card-selected-bar" />}
    </div>
  )
}

export default ProductCatalog
