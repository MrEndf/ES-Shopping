import db from '../config/db.js'

// ---------- Helpers ----------

const optionalText = (value) => {
    if (typeof value !== "string") return null
    const trimmed = value.trim()
    return trimmed === "" ? null : trimmed
}

const validateProduct = ({ name, price, category, description, image_url }) => {
    if (typeof name !== "string" || name.trim().length < 2 || name.length > 255) {
        return "Le nom doit contenir entre 2 et 255 caractères"
    }
    const p = Number(price)
    if (price === undefined || price === null || price === "" || !Number.isFinite(p) || p < 0) {
        return "Le prix doit être un nombre positif"
    }
    if (typeof category !== "string" || category.trim().length === 0) {
        return "La catégorie est obligatoire"
    }
    if (description != null && (typeof description !== "string" || description.length > 2000)) {
        return "La description ne doit pas dépasser 2000 caractères"
    }
    const img = optionalText(image_url)
    if (img && (img.length > 500 || !/^https?:\/\//i.test(img))) {
        return "L'image doit être un lien commençant par http:// ou https://"
    }
    return null
}

const parseId = (value) => {
    const id = Number(value)
    return Number.isInteger(id) && id > 0 ? id : null
}

// ---------- Contrôleurs ----------

//Ajout d'un produit à la db
const addProduct = async (req, res) => {
    try {
        const error = validateProduct(req.body)
        if (error) return res.status(400).json({ message: error })

        const { name, price, category, description, image_url } = req.body
        const sql = "INSERT INTO products (name, price, category, description, image_url) VALUES (?, ?, ?, ?, ?)"

        const [result] = await db.execute(sql, [
            name.trim(), Number(price), category.trim(), optionalText(description), optionalText(image_url)
        ])
        res.status(201).json({ message: "Produit ajouté avec succès", productId: result.insertId })
    } catch (error) {
        console.error("Erreur lors de l'ajout du produit:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Récupération de tous les produits (avec la pagination)
const getAllProducts = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50)
        const offset = (page - 1) * limit
        const { category } = req.query

        let where = "WHERE is_deleted = 0"
        const params = []

        if (typeof category === "string" && category) {
            where += " AND category = ?"
            params.push(category)
        }

        // db.query (et non db.execute) car LIMIT/OFFSET posent problème avec execute sur MySQL 8
        const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM products ${where}`, params)
        const [rows] = await db.query(
            `SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [...params, limit, offset]
        )

        res.status(200).json({
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            data: rows
        })
    } catch (error) {
        console.error("Erreur lors de la récupération des produits:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Récupération d'un produit par son ID
const getProductById = async (req, res) => {
    try {
        const id = parseId(req.params.id)
        if (!id) return res.status(400).json({ message: "ID invalide" })

        const sql = "SELECT * FROM products WHERE id = ? AND is_deleted = 0"
        const [rows] = await db.execute(sql, [id])

        if (rows.length === 0) {
            return res.status(404).json({ message: "Produit non trouvé" })
        }
        res.status(200).json(rows[0])
    } catch (error) {
        console.error("Erreur lors de la récupération du produit:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Mise à jour d'un produit par son ID
const updateProductById = async (req, res) => {
    try {
        const id = parseId(req.params.id)
        if (!id) return res.status(400).json({ message: "ID invalide" })

        const error = validateProduct(req.body)
        if (error) return res.status(400).json({ message: error })

        const { name, price, category, description, image_url } = req.body
        const sql = `UPDATE products
                     SET name = ?, price = ?, category = ?, description = ?, image_url = ?
                     WHERE id = ? AND is_deleted = 0`
        const [result] = await db.execute(sql, [
            name.trim(), Number(price), category.trim(), optionalText(description), optionalText(image_url), id
        ])

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produit non trouvé" })
        }
        res.status(200).json({ message: "Produit mis à jour avec succès" })
    } catch (error) {
        console.error("Erreur lors de la mise à jour du produit:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Suppression d'un produit (suppression "douce" : on garde la ligne pour l'historique des commandes)
const deleteProductById = async (req, res) => {
    try {
        const id = parseId(req.params.id)
        if (!id) return res.status(400).json({ message: "ID invalide" })

        const sql = "UPDATE products SET is_deleted = 1 WHERE id = ? AND is_deleted = 0"
        const [result] = await db.execute(sql, [id])

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Produit non existant" })
        }
        res.status(200).json({ message: "Produit supprimé avec succès" })
    } catch (error) {
        console.error("Erreur lors de la suppression du produit:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Liste des catégories avec le nombre de produits (pour la page d'accueil et les filtres)
const getCategories = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT category AS name, COUNT(*) AS count
             FROM products
             WHERE is_deleted = 0
             GROUP BY category
             ORDER BY category ASC`
        )
        res.status(200).json({ data: rows })
    } catch (error) {
        console.error("Erreur lors de la récupération des catégories:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Meilleures ventes : triées par quantité vendue. Tant qu'il n'y a pas de commandes, ce sont les plus récents.
const getBestSellers = async (req, res) => {
    try {
        const limit = Math.min(Math.max(parseInt(req.query.limit) || 6, 1), 12)
        const [rows] = await db.query(
            `SELECT p.*, COALESCE(SUM(oi.quantity), 0) AS sold
             FROM products p
             LEFT JOIN order_items oi ON oi.product_id = p.id
             WHERE p.is_deleted = 0
             GROUP BY p.id
             ORDER BY sold DESC, p.created_at DESC
             LIMIT ?`,
            [limit]
        )
        res.status(200).json({ data: rows })
    } catch (error) {
        console.error("Erreur lors de la récupération des meilleures ventes:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

export {
    addProduct,
    getAllProducts,
    getProductById,
    updateProductById,
    deleteProductById,
    getCategories,
    getBestSellers
}
