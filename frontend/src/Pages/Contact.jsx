import { CONTACT } from '../utils/contact'

const Contact = () => {
  return (
    <section className="section">
      <div className="container prose">
        <h1 className="page-title">Nous contacter</h1>
        <p>Le moyen le plus rapide de nous joindre est un message sur WhatsApp ou Instagram.</p>

        <ul className="contact-list">
          <li>
            <strong>WhatsApp</strong>
            <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">Envoyer un message</a>
          </li>
          <li>
            <strong>Instagram</strong>
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Voir notre profil</a>
          </li>
          <li>
            <strong>Téléphone</strong>
            <a href={CONTACT.phoneLink}>{CONTACT.phone}</a>
          </li>
        </ul>
      </div>
    </section>
  )
}

export default Contact
