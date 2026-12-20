import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import useFetch from '../hooks/useFetch'
import { STATUS_LABELS, formatDate, formatPrice, getErrorMessage } from '../utils/helpers'

const Orders = () => {
  const { data, loading, error } = useFetch('/orders')
  const [openId, setOpenId] = useState(null)
  const [details, setDetails] = useState({}) // détails déjà chargés, par id de commande

  const orders = data?.data ?? []

  // Le détail d'une commande n'est chargé qu'au premier clic
  const toggleDetails = async (id) => {
    if (openId === id) {
      setOpenId(null)
      return
    }
    setOpenId(id)
    if (details[id]) return

    try {
      const res = await api.get(`/orders/${id}`)
      setDetails(current => ({ ...current, [id]: res.data }))
    } catch (err) {
      setDetails(current => ({ ...current, [id]: { error: getErrorMessage(err) } }))
    }
  }

  return (
    <section className="section">
      <div className="container">
        <h1 className="page-title">Mes commandes</h1>

        {loading && <p className="page-message">Chargement...</p>}
        {error && <p className="alert alert-error" role="alert">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="empty-state">
            <p>Vous n'avez pas encore passé de commande.</p>
            <Link to="/products" className="btn btn-primary">Découvrir les produits</Link>
          </div>
        )}

        <ul className="order-list">
          {orders.map(order => {
            const detail = details[order.id]
            const isOpen = openId === order.id

            return (
              <li key={order.id} className="order-card">
                <div className="order-head">
                  <div>
                    <h2>Commande n°{order.id}</h2>
                    <p className="order-meta">Passée le {formatDate(order.created_at)}</p>
                  </div>
                  <span className={`status status-${order.status}`}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                  <strong>{formatPrice(order.total)}</strong>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    aria-expanded={isOpen}
                    onClick={() => toggleDetails(order.id)}
                  >
                    {isOpen ? 'Masquer le détail' : 'Voir le détail'}
                  </button>
                </div>

                {isOpen && (
                  <div className="order-detail">
                    {!detail && <p>Chargement...</p>}
                    {detail?.error && <p className="alert alert-error" role="alert">{detail.error}</p>}
                    {detail?.items && (
                      <div className="table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Produit</th>
                              <th>Prix unitaire</th>
                              <th>Quantité</th>
                              <th>Sous-total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {detail.items.map(item => (
                              <tr key={item.product_id}>
                                <td>{item.name}</td>
                                <td>{formatPrice(item.unit_price)}</td>
                                <td>{item.quantity}</td>
                                <td>{formatPrice(item.unit_price * item.quantity)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export default Orders
