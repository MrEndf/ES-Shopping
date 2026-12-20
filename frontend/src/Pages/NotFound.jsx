import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <section className="section">
      <div className="container prose">
        <h1 className="page-title">Page introuvable</h1>
        <p>Cette page n'existe pas ou a été déplacée.</p>
        <div className="button-row">
          <Link to="/" className="btn btn-primary">Retour à l'accueil</Link>
          <Link to="/products" className="btn btn-outline">Voir les produits</Link>
        </div>
      </div>
    </section>
  )
}

export default NotFound
