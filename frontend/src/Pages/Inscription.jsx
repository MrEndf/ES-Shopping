import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { getErrorMessage } from '../utils/helpers'

const Inscription = () => {
  const navigate = useNavigate()

  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (values.password !== values.confirm) {
      setError('Les deux mots de passe ne sont pas identiques.')
      return
    }

    setSubmitting(true)
    try {
      await api.post('/users/inscription', {
        name: values.name,
        email: values.email,
        password: values.password
      })
      navigate('/login', { state: { registered: true } })
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Créer un compte</h1>
        <p className="lead">Commandez et suivez vos achats en quelques clics.</p>

        {error && <p className="alert alert-error" role="alert">{error}</p>}

        <div className="form-field">
          <label htmlFor="name">Nom</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            required
            minLength={2}
            maxLength={100}
          />
        </div>

        <div className="form-field">
          <label htmlFor="email">Adresse e-mail</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="votre@email.com"
            value={values.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Mot de passe (8 caractères minimum)</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            required
            minLength={8}
            maxLength={72}
          />
        </div>

        <div className="form-field">
          <label htmlFor="confirm">Confirmer le mot de passe</label>
          <input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            value={values.confirm}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Création du compte...' : 'Créer mon compte'}
        </button>

        <p className="auth-switch">
          Vous avez déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </div>
  )
}

export default Inscription
