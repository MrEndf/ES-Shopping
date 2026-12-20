import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import SearchBar from '../Components/SearchBar'
import ProductGrid from '../Components/ProductGrid'
import Pagination from '../Components/Pagination'
import useFetch from '../hooks/useFetch'

const LIMIT = 12

const SORTS = [
  { value: 'newest', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'name_asc', label: 'Nom (A à Z)' }
]

const Products = () => {
  // Les filtres vivent dans l'URL (/products?q=robe&category=femme&page=2) :
  // on peut partager le lien, et le bouton "retour" du navigateur fonctionne.
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const category = params.get('category') || ''
  const minPrice = params.get('minPrice') || ''
  const maxPrice = params.get('maxPrice') || ''
  const sort = params.get('sort') || 'newest'
  const page = Math.max(parseInt(params.get('page')) || 1, 1)

  // Les champs de prix ne sont appliqués qu'au clic sur "Filtrer"
  const [minInput, setMinInput] = useState(minPrice)
  const [maxInput, setMaxInput] = useState(maxPrice)

  useEffect(() => {
    setMinInput(minPrice)
    setMaxInput(maxPrice)
  }, [minPrice, maxPrice])

  const updateParams = (changes, { keepPage = false } = {}) => {
    setParams(prev => {
      const next = new URLSearchParams(prev)
      Object.entries(changes).forEach(([key, value]) => {
        if (value === '' || value == null) next.delete(key)
        else next.set(key, String(value))
      })
      if (!keepPage) next.delete('page') // un nouveau filtre ramène à la page 1
      return next
    })
  }

  const goToPage = (newPage) => {
    updateParams({ page: newPage > 1 ? newPage : '' }, { keepPage: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePriceSubmit = (e) => {
    e.preventDefault()
    updateParams({ minPrice: minInput, maxPrice: maxInput })
  }

  // On n'envoie à l'API que les filtres renseignés
  const searchParams = Object.fromEntries(
    Object.entries({ q, category, minPrice, maxPrice, sort, page, limit: LIMIT }).filter(([, v]) => v !== '')
  )

  const { data, loading, error } = useFetch('/search', searchParams)
  const { data: categoriesData } = useFetch('/products/categories')

  const categories = categoriesData?.data ?? []
  const products = data?.data ?? []
  const total = data?.total ?? 0
  const hasFilters = Boolean(q || category || minPrice || maxPrice || sort !== 'newest')

  return (
    <section className="section">
      <div className="container">
        <div className="page-header">
          <h1>Nos produits</h1>
        </div>

        <div className="filters">
          <div className="filter-search">
            <SearchBar
              live
              value={q}
              onSearch={value => updateParams({ q: value })}
              placeholder="Rechercher par nom ou description"
            />
          </div>

          <div className="filter-field">
            <label htmlFor="filter-category">Catégorie</label>
            <select
              id="filter-category"
              value={category}
              onChange={e => updateParams({ category: e.target.value })}
            >
              <option value="">Toutes les catégories</option>
              {categories.map(c => (
                <option key={c.name} value={c.name}>{c.name} ({c.count})</option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="filter-sort">Trier par</label>
            <select
              id="filter-sort"
              value={sort}
              onChange={e => updateParams({ sort: e.target.value === 'newest' ? '' : e.target.value })}
            >
              {SORTS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          <form className="filter-price" onSubmit={handlePriceSubmit}>
            <div className="filter-field">
              <label htmlFor="filter-min">Prix min (XAF)</label>
              <input
                id="filter-min"
                type="number"
                min="0"
                step="any"
                inputMode="numeric"
                value={minInput}
                onChange={e => setMinInput(e.target.value)}
              />
            </div>
            <div className="filter-field">
              <label htmlFor="filter-max">Prix max (XAF)</label>
              <input
                id="filter-max"
                type="number"
                min="0"
                step="any"
                inputMode="numeric"
                value={maxInput}
                onChange={e => setMaxInput(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-outline">Filtrer</button>
          </form>
        </div>

        <p className="results-info" aria-live="polite">
          {loading
            ? 'Recherche en cours...'
            : `${total} produit${total > 1 ? 's' : ''} trouvé${total > 1 ? 's' : ''}${q ? ` pour « ${q} »` : ''}`}
          {hasFilters && (
            <>
              {' '}
              <button type="button" className="link-button" onClick={() => setParams({})}>
                Réinitialiser les filtres
              </button>
            </>
          )}
        </p>

        <ProductGrid
          products={products}
          loading={loading}
          error={error}
          skeletonCount={LIMIT}
          emptyMessage="Aucun produit ne correspond à votre recherche. Essayez d'autres mots ou retirez un filtre."
        />

        {!loading && !error && (
          <Pagination page={page} totalPages={data?.totalPages} onChange={goToPage} />
        )}
      </div>
    </section>
  )
}

export default Products
