import { Link } from 'react-router-dom'

// Une catégorie cliquable : mène à la liste des produits filtrée
const CategoryItem = ({ name, count }) => {
  return (
    <Link to={`/products?category=${encodeURIComponent(name)}`} className="category-item">
      <span className="category-name">{name}</span>
      <span className="category-count">{count} produit{count > 1 ? 's' : ''}</span>
    </Link>
  )
}

export default CategoryItem
