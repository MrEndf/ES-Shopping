import { Link } from 'react-router-dom'
import { CONTACT } from '../utils/contact'

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>ES Shopping</h3>
          <p>L'élégance du shopping à portée de main.</p>
        </div>

        <div>
          <h3>Aide</h3>
          <ul className="footer-links">
            <li><Link to="/about">À propos</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/orders">Mes commandes</Link></li>
          </ul>
        </div>

        <div>
          <h3>Nous joindre</h3>
          <ul className="footer-links">
            <li><a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
            <li><a href={CONTACT.phoneLink}>{CONTACT.phone}</a></li>
          </ul>
        </div>
      </div>

      <div className="container copyrights">
        &copy; {new Date().getFullYear()} ES Shopping - Tous droits réservés
      </div>
    </footer>
  )
}

export default Footer
