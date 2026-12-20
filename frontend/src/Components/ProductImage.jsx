import { useEffect, useState } from 'react'

// Affiche l'image du produit, ou une vignette avec sa première lettre
// s'il n'y a pas d'image ou si le lien est cassé.
const ProductImage = ({ src, name }) => {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  if (!src || failed) {
    return (
      <span className="image-placeholder" aria-hidden="true">
        {name?.charAt(0).toUpperCase()}
      </span>
    )
  }

  return <img src={src} alt={name} loading="lazy" onError={() => setFailed(true)} />
}

export default ProductImage
