import Card from './Card'

// Grille responsive : gère aussi le chargement, l'erreur et le cas "aucun résultat"
const ProductGrid = ({
  products = [],
  loading = false,
  error = '',
  skeletonCount = 8,
  emptyMessage = 'Aucun produit pour le moment.'
}) => {
  if (error) {
    return <p className="alert alert-error" role="alert">{error}</p>
  }

  if (loading) {
    return (
      <div className="product-grid" aria-busy="true">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <div key={i} className="card-skeleton" />
        ))}
      </div>
    )
  }

  if (products.length === 0) {
    return <div className="empty-state"><p>{emptyMessage}</p></div>
  }

  return (
    <div className="product-grid">
      {products.map(product => (
        <Card key={product.id} product={product} />
      ))}
    </div>
  )
}

export default ProductGrid
