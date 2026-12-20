import { Link } from 'react-router-dom'

const About = () => {
  return (
    <section className="section">
      <div className="container prose">
        <h1 className="page-title">À propos de ES Shopping</h1>
        <p>
          ES Shopping est une boutique en ligne pensée pour rendre le shopping simple et élégant.
          Nous réunissons des produits choisis avec soin, accessibles à tous.
        </p>
        <p>
          Une question sur un produit ou sur une commande ? Écrivez-nous, nous vous répondons avec plaisir.
        </p>
        <div className="button-row">
          <Link to="/products" className="btn btn-primary">Voir les produits</Link>
          <Link to="/contact" className="btn btn-outline">Nous contacter</Link>
        </div>
      </div>
    </section>
  )
}

export default About
