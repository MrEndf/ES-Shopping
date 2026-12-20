import db from '../config/db.js'

// Création d'une commande à partir du panier
// Body attendu :
// {
//   "items": [ { "productId": 3, "quantity": 2 }, ... ],
//   "shipping": {
//     "fullName": "Jean Dupont",
//     "phone": "690000000",
//     "address": "Quartier Bastos, Yaoundé"
//   },
//   "paymentMethod": "cod" | "mobile_money"
// }
const createOrder = async (req, res) => {
    const { items, shipping, paymentMethod } = req.body

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
        return res.status(400).json({ message: "Le panier est vide ou invalide" })
    }

    // Validation des informations de livraison
    const fullName = String(shipping?.fullName || '').trim()
    const phone = String(shipping?.phone || '').trim()
    const address = String(shipping?.address || '').trim()
    const method = paymentMethod === 'mobile_money' ? 'mobile_money' : 'cod'

    if (fullName.length < 2 || fullName.length > 120) {
        return res.status(400).json({ message: "Veuillez renseigner un nom complet valide" })
    }
    if (phone.length < 8 || phone.length > 30) {
        return res.status(400).json({ message: "Veuillez renseigner un numéro de téléphone valide" })
    }
    if (address.length < 5 || address.length > 255) {
        return res.status(400).json({ message: "Veuillez renseigner une adresse de livraison valide" })
    }

    // Regroupement des doublons et validation des quantités
    const quantities = new Map()
    for (const item of items) {
        const productId = Number(item?.productId)
        const quantity = Number(item?.quantity)

        if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Produit ou quantité invalide" })
        }
        quantities.set(productId, (quantities.get(productId) || 0) + quantity)
    }
    for (const q of quantities.values()) {
        if (q > 99) return res.status(400).json({ message: "Quantité maximale : 99 par produit" })
    }

    const ids = [...quantities.keys()]
    const conn = await db.getConnection()

    try {
        await conn.beginTransaction()

        const [products] = await conn.query(
            "SELECT id, price FROM products WHERE id IN (?) AND is_deleted = 0",
            [ids]
        )

        if (products.length !== ids.length) {
            await conn.rollback()
            return res.status(400).json({ message: "Un ou plusieurs produits ne sont plus disponibles" })
        }

        // Calcul en centimes pour éviter les erreurs d'arrondi
        let totalCents = 0
        const itemRows = []
        for (const p of products) {
            const quantity = quantities.get(p.id)
            const unitCents = Math.round(Number(p.price) * 100)
            totalCents += unitCents * quantity
            itemRows.push([null, p.id, quantity, (unitCents / 100).toFixed(2)])
        }

        const total = (totalCents / 100).toFixed(2)
        const [orderResult] = await conn.execute(
            `INSERT INTO orders (user_id, customer_name, phone, shipping_address, payment_method, total)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [req.user.id, fullName, phone, address, method, total]
        )
        const orderId = orderResult.insertId

        itemRows.forEach(row => { row[0] = orderId })
        await conn.query(
            "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES ?",
            [itemRows]
        )

        await conn.commit()
        res.status(201).json({
            message: "Commande créée avec succès",
            orderId,
            total,
            paymentMethod: method
        })
    } catch (error) {
        try { await conn.rollback() } catch (_) {}
        console.error("Erreur lors de la création de la commande:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    } finally {
        conn.release()
    }
}

// Liste des commandes de l'utilisateur connecté
const getMyOrders = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT id, customer_name, phone, shipping_address, payment_method, total, status, created_at
             FROM orders
             WHERE user_id = ?
             ORDER BY created_at DESC`,
            [req.user.id]
        )
        res.status(200).json({ data: rows })
    } catch (error) {
        console.error("Erreur lors de la récupération des commandes:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

// Détail d'une commande (uniquement la sienne, sauf pour un admin)
const getOrderById = async (req, res) => {
    try {
        const id = Number(req.params.id)
        if (!Number.isInteger(id) || id < 1) {
            return res.status(400).json({ message: "ID invalide" })
        }

        const [orders] = await db.execute(
            `SELECT id, user_id, customer_name, phone, shipping_address, payment_method, total, status, created_at
             FROM orders
             WHERE id = ?`,
            [id]
        )
        const order = orders[0]

        if (!order || (order.user_id !== req.user.id && req.user.role !== "admin")) {
            return res.status(404).json({ message: "Commande non trouvée" })
        }

        const [items] = await db.execute(
            `SELECT oi.product_id, p.name, oi.quantity, oi.unit_price
             FROM order_items oi
             JOIN products p ON p.id = oi.product_id
             WHERE oi.order_id = ?`,
            [id]
        )

        res.status(200).json({ ...order, items })
    } catch (error) {
        console.error("Erreur lors de la récupération de la commande:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

export { createOrder, getMyOrders, getOrderById }