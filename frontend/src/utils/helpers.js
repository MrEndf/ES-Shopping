// 3000 -> "3 000 XAF"
export const formatPrice = (value) => {
    const n = Number(value)
    if (!Number.isFinite(n)) return ''
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n)} XAF`
}

export const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

// Message à afficher à l'utilisateur quand une requête échoue
export const getErrorMessage = (error) =>
    error.response?.data?.message || "Impossible de contacter le serveur. Vérifiez votre connexion."

export const STATUS_LABELS = {
    pending: 'En attente',
    paid: 'Payée',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée'
}
