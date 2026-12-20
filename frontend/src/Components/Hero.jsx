import { Link } from 'react-router-dom'

const Hero = () => {
  return (
    <section className="hero">
      <div className="container">
        <p className="hero-kicker">Bienvenue sur</p>
        <h1 className="hero-title">ES Shopping</h1>
        <p className="hero-lead">L'élégance du shopping à portée de main.</p>
        <p className="hero-text">
          Découvrez un univers de shopping moderne, élégant et accessible à tous.
        </p>
        <Link to="/products" className="btn btn-gold">Découvrir la boutique</Link>
      </div>
    </section>
  )
}

export default Hero
