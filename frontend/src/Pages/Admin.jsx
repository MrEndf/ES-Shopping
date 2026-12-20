import { useRef, useState } from 'react'
import ProductImage from '../Components/ProductImage'
import Pagination from '../Components/Pagination'
import api from '../api/axios'
import useFetch from '../hooks/useFetch'
import { formatPrice, getErrorMessage } from '../utils/helpers'

const EMPTY_FORM = { name: '', price: '', category: '', description: '', image_url: '' }

const Admin = () => {
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch('/products/getproducts', { page, limit: 10 })
  const { data: categoriesData, reload: reloadCategories } = useFetch('/products/categories')

  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const formRef = useRef(null)

  const products = data?.data ?? []
  const categories = categoriesData?.data ?? []

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const resetForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  const startEdit = (product) => {
    setEditingId(product.id)
    setForm({
      name: product.name,
      price: String(Number(product.price)),
      category: product.category,
      description: product.description || '',
      image_url: product.image_url || ''
    })
    setMessage({ type: '', text: '' })
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })

    try {
      if (editingId) {
        await api.patch(`/products/update/${editingId}`, form)
        setMessage({ type: 'success', text: 'Produit mis à jour.' })
      } else {
        await api.post('/products/add', form)
        setMessage({ type: 'success', text: 'Produit ajouté.' })
      }
      resetForm()
      reload()
      reloadCategories()
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Supprimer « ${product.name} » ?`)) return

    try {
      await api.delete(`/products/delete/${product.id}`)
      setMessage({ type: 'success', text: 'Produit supprimé.' })
      if (editingId === product.id) resetForm()

      // Dernier produit de la page : on recule d'une page (ce qui recharge la liste)
      if (products.length === 1 && page > 1) setPage(page - 1)
      else reload()
      reloadCategories()
    } catch (err) {
      setMessage({ type: 'error', text: getErrorMessage(err) })
    }
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">Administration des produits</h1>

        {message.text && (
          <p className={`alert alert-${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}

        <div className="admin-layout">
          <form className="admin-form" onSubmit={handleSubmit} ref={formRef}>
            <h2>{editingId ? 'Modifier le produit' : 'Ajouter un produit'}</h2>

            <div className="form-field">
              <label htmlFor="name">Nom</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required maxLength={255} />
            </div>

            <div className="form-field">
              <label htmlFor="price">Prix (XAF)</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="any"
                value={form.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="category">Catégorie</label>
              <input
                id="category"
                name="category"
                list="category-options"
                value={form.category}
                onChange={handleChange}
                required
                maxLength={100}
              />
              <datalist id="category-options">
                {categories.map(c => <option key={c.name} value={c.name} />)}
              </datalist>
            </div>

            <div className="form-field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                maxLength={2000}
              />
            </div>

            <div className="form-field">
              <label htmlFor="image_url">Lien de l'image</label>
              <input
                id="image_url"
                name="image_url"
                type="url"
                placeholder="https://..."
                value={form.image_url}
                onChange={handleChange}
              />
            </div>

            <div className="button-row">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Enregistrement...' : editingId ? 'Enregistrer les modifications' : 'Ajouter le produit'}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Annuler
                </button>
              )}
            </div>
          </form>

          <div>
            {loading && <p className="page-message">Chargement...</p>}
            {error && <p className="alert alert-error" role="alert">{error}</p>}

            {!loading && !error && products.length === 0 && (
              <div className="empty-state"><p>Aucun produit. Ajoutez le premier avec le formulaire.</p></div>
            )}

            {!loading && products.length > 0 && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Produit</th>
                      <th>Catégorie</th>
                      <th>Prix</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td>
                          <div className="row-product">
                            <div className="thumb thumb-sm">
                              <ProductImage src={product.image_url} name={product.name} />
                            </div>
                            <span>{product.name}</span>
                          </div>
                        </td>
                        <td>{product.category}</td>
                        <td>{formatPrice(product.price)}</td>
                        <td>
                          <div className="row-actions">
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(product)}>
                              Modifier
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(product)}>
                              Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && !error && <Pagination page={page} totalPages={data?.totalPages} onChange={setPage} />}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Admin
