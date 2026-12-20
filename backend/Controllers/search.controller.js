import db from '../config/db.js'

// Seules ces valeurs sont acceptées pour le tri.
// On n'écrit JAMAIS directement ce que l'utilisateur envoie dans le SQL.
const SORT_OPTIONS = {
    newest: "created_at DESC",
    price_asc: "price ASC",
    price_desc: "price DESC",
    name_asc: "name ASC"
}

// Échappe % et _ pour qu'ils soient traités comme du texte normal dans un LIKE
const escapeLike = (text) => text.replace(/[\\%_]/g, "\\$&")

const asString = (value) => (typeof value === "string" ? value.trim() : "")

const asPrice = (value) => {
    if (value === undefined || value === "") return null
    const n = Number(value)
    return Number.isFinite(n) && n >= 0 ? n : NaN
}

// Fonction commune aux trois recherches
const runSearch = async (req, res, allowed) => {
    try {
        const q = allowed.includes("q") ? asString(req.query.q) : ""
        const category = allowed.includes("category") ? asString(req.query.category) : ""
        const minPrice = allowed.includes("price") ? asPrice(req.query.minPrice) : null
        const maxPrice = allowed.includes("price") ? asPrice(req.query.maxPrice) : null

        if (Number.isNaN(minPrice) || Number.isNaN(maxPrice)) {
            return res.status(400).json({ message: "Les prix doivent être des nombres positifs" })
        }
        if (allowed.includes("q") && !allowed.includes("category") && !q) {
            return res.status(400).json({ message: "Le paramètre 'q' est obligatoire" })
        }
        if (allowed.includes("category") && !allowed.includes("q") && !category) {
            return res.status(400).json({ message: "Le paramètre 'category' est obligatoire" })
        }

        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50)
        const offset = (page - 1) * limit
        const orderBy = SORT_OPTIONS[req.query.sort] || SORT_OPTIONS.newest

        let where = "WHERE is_deleted = 0"
        const params = []

        if (q) {
            where += " AND name LIKE ?"
            params.push(`%${escapeLike(q)}%`)
        }
        if (category) {
            where += " AND category = ?"
            params.push(category)
        }
        if (minPrice !== null) {
            where += " AND price >= ?"
            params.push(minPrice)
        }
        if (maxPrice !== null) {
            where += " AND price <= ?"
            params.push(maxPrice)
        }

        const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM products ${where}`, params)
        const [rows] = await db.query(
            `SELECT * FROM products ${where} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        )

        res.status(200).json({ page, limit, total, totalPages: Math.ceil(total / limit), data: rows })
    } catch (error) {
        console.error("Erreur lors de la recherche:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//recherche d'un produit depuis la barre de recherche   GET /search/name?q=chaussure
const searchByName = (req, res) => runSearch(req, res, ["q"])

//recherche d'un produit avec les catégories            GET /search/category?category=vetements
const searchByCat = (req, res) => runSearch(req, res, ["category"])

//recherche combinée   GET /search?q=chaussure&category=sport&minPrice=10&maxPrice=50&sort=price_asc
const fullSearch = (req, res) => runSearch(req, res, ["q", "category", "price"])

export { searchByName, searchByCat, fullSearch }
