import ProductGrid from './ProductGrid'
import useFetch from '../hooks/useFetch'

const Newcollections = () => {
  const { data, loading, error } = useFetch('/products/getproducts', { limit: 4 })
  const products = data?.data ?? []

  if (!loading && !error && products.length === 0) return null

  return (
    <section className="section new-collections">
      <div className="container">
        <div className="section-title">
          <h2>Nouveautés</h2>
          <p>Les derniers articles ajoutés à la boutique.</p>
        </div>

        <ProductGrid products={products} loading={loading} error={error} skeletonCount={4} />
      </div>
    </section>
  )
}

export default Newcollections
