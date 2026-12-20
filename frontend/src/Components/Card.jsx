import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/helpers'

// Utilisation : <Card product={product} />
const Card = ({ product }) => {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const handleAdd = () => {
    addItem(product)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1500)
  }

  const url = `/products/${product.id}`

  return (
    <article className="card">
      {/* Le lien de l'image double celui du titre : on le cache aux lecteurs d'écran */}
      <Link to={url} className="product-image" tabIndex={-1} aria-hidden="true">
        <ProductImage src={product.image_url} name={product.name} />
      </Link>

      <div className="product-content">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">
          <Link to={url}>{product.name}</Link>
        </h3>
        {product.description && <p className="product-desc">{product.description}</p>}
        <p className="product-price">{formatPrice(product.price)}</p>
      </div>

      <div className="controls">
        <button type="button" className="btn btn-primary btn-block" onClick={handleAdd}>
          {added ? 'Ajouté au panier' : 'Ajouter au panier'}
        </button>
      </div>
    </article>
  )
}

export default Card
