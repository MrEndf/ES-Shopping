import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductImage from '../Components/ProductImage'
import useFetch from '../hooks/useFetch'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/helpers'

const ProductDetail = () => {
  const { id } = useParams()
  const { data: product, loading, error } = useFetch(`/products/product/${id}`)
  const { addItem } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  // Nouvelle fiche produit : on repart de zéro
  useEffect(() => {
    setQuantity(1)
    setAdded(false)
  }, [id])

  if (loading) return <p className="page-message">Chargement du produit...</p>

  if (error || !product) {
    return (
      <section className="section">
        <div className="container">
          <p className="alert alert-error" role="alert">{error || 'Produit introuvable.'}</p>
          <Link to="/products" className="btn btn-outline">Retour aux produits</Link>
        </div>
      </section>
    )
  }

  const handleAdd = () => {
    addItem(product, quantity)
    setAdded(true)
  }

  return (
    <section className="section">
      <div className="container">
        <Link to="/products" className="back-link">Retour aux produits</Link>

        <div className="detail">
          <div className="detail-image">
            <ProductImage src={product.image_url} name={product.name} />
          </div>

          <div className="detail-info">
            <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="detail-category">
              {product.category}
            </Link>
            <h1>{product.name}</h1>
            <p className="detail-price">{formatPrice(product.price)}</p>

            {product.description && <p className="detail-desc">{product.description}</p>}

            <div className="detail-actions">
              <div className="form-field">
                <label htmlFor="quantity">Quantité</label>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  max="99"
                  value={quantity}
                  onChange={e => {
                    setQuantity(Math.min(99, Math.max(1, parseInt(e.target.value) || 1)))
                    setAdded(false)
                  }}
                />
              </div>
              <button type="button" className="btn btn-primary" onClick={handleAdd}>
                Ajouter au panier
              </button>
            </div>

            {added && (
              <p className="alert alert-success" role="status">
                Produit ajouté au panier. <Link to="/cart">Voir le panier</Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductDetail
