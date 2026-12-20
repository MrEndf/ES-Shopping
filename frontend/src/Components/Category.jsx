import CategoryItem from './CategoryItem'
import useFetch from '../hooks/useFetch'

const Category = () => {
  const { data } = useFetch('/products/categories')
  const categories = data?.data ?? []

  // Pas de catégories (ou serveur éteint) : on n'affiche pas la section
  if (categories.length === 0) return null

  return (
    <section className="section categories">
      <div className="container">
        <div className="section-title">
          <h2>Nos catégories</h2>
          <p>Parcourez la boutique par univers.</p>
        </div>

        <div className="category-container">
          {categories.map(category => (
            <CategoryItem key={category.name} name={category.name} count={category.count} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Category
