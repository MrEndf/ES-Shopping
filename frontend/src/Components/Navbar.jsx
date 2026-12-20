import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import SearchBar from './SearchBar'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const links = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/products', label: 'Produits' },
  { to: '/about', label: 'À propos' },
  { to: '/contact', label: 'Contact' }
]

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const location = useLocation()

  // Ferme le menu mobile à chaque changement de page
  useEffect(() => {
    setIsOpen(false)
  }, [location.pathname])

  const handleSearch = (q) => {
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  // Les mêmes liens servent pour le menu ordinateur et le menu mobile
  const renderLinks = () => (
    <>
      {links.map(link => (
        <li key={link.to}>
          <NavLink className="nav-link" to={link.to} end={link.end}>{link.label}</NavLink>
        </li>
      ))}
      {user ? (
        <>
          <li><NavLink className="nav-link" to="/orders">Mes commandes</NavLink></li>
          {user.role === 'admin' && (
            <li><NavLink className="nav-link" to="/admin">Administration</NavLink></li>
          )}
          <li>
            <button type="button" className="nav-link" onClick={handleLogout}>Déconnexion</button>
          </li>
        </>
      ) : (
        <li><NavLink className="nav-link" to="/login">Connexion</NavLink></li>
      )}
    </>
  )

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-logo">ES Shopping</Link>

        <nav className="nav-links-bs" aria-label="Navigation principale">
          <ul>{renderLinks()}</ul>
        </nav>

        <div className="nav-tools">
          <div className="nav-search">
            <SearchBar onSearch={handleSearch} />
          </div>

          <Link to="/cart" className="nav-cart" aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}>
            Panier
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>

          <button
            type="button"
            className="nav-toggle"
            onClick={() => setIsOpen(open => !open)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {isOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav className="nav-links-ms" aria-label="Menu mobile">
          <SearchBar onSearch={handleSearch} />
          <ul>{renderLinks()}</ul>
        </nav>
      )}
    </header>
  )
}

export default Navbar
