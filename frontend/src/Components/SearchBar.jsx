import { useEffect, useRef, useState } from 'react'

// Barre de recherche.
// - live : lance la recherche automatiquement 400 ms après la dernière frappe
// - sinon : la recherche se lance à l'appui sur Entrée ou sur le bouton
const SearchBar = ({ value = '', onSearch, live = false, placeholder = 'Rechercher un produit' }) => {
  const [text, setText] = useState(value)
  const lastSent = useRef(value) // dernière valeur envoyée à la page

  // Si la valeur change depuis l'extérieur (filtres réinitialisés, recherche de la navbar...),
  // on met le champ à jour. Les valeurs qu'on a envoyées nous-mêmes sont ignorées.
  useEffect(() => {
    if (value !== lastSent.current) {
      lastSent.current = value
      setText(value)
    }
  }, [value])

  useEffect(() => {
    if (!live) return
    const timer = setTimeout(() => {
      const clean = text.trim()
      if (clean !== lastSent.current) {
        lastSent.current = clean
        onSearch(clean)
      }
    }, 400)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, live])

  const handleSubmit = (e) => {
    e.preventDefault()
    const clean = text.trim()
    lastSent.current = clean
    onSearch(clean)
  }

  return (
    <form className="search-bar" role="search" onSubmit={handleSubmit}>
      <input
        type="search"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={placeholder}
        aria-label="Rechercher un produit"
        maxLength={100}
      />
      <button type="submit" className="search-submit">Chercher</button>
    </form>
  )
}

export default SearchBar
