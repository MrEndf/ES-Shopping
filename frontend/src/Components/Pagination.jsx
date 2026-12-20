const Pagination = ({ page, totalPages, onChange }) => {
  if (!totalPages || totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Précédent
      </button>
      <span>Page {page} sur {totalPages}</span>
      <button type="button" className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Suivant
      </button>
    </nav>
  )
}

export default Pagination
