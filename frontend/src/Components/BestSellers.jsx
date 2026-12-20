import { Link } from 'react-router-dom'
import ProductGrid from './ProductGrid'
import useFetch from '../hooks/useFetch'

const BestSellers = () => {
  const { data, loading, error } = useFetch('/products/bestsellers', { limit: 6 })
  const products = data?.data ?? []

  if (!loading && !error && products.length === 0) return null

  return (
    <section className="section section-alt best-sellers">
      <div className="container">
        <div className="section-title">
          <h2>Nos meilleures ventes</h2>
          <p>Les produits que nos clients commandent le plus.</p>
        </div>

        <ProductGrid products={products} loading={loading} error={error} skeletonCount={6} />

        <div className="section-footer">
          <Link to="/products" className="btn btn-outline">Voir tous les produits</Link>
        </div>
      </div>
    </section>
  )
}

export default BestSellers
