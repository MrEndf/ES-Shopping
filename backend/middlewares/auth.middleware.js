import jwt from "jsonwebtoken"

// Vérifie que l'utilisateur est connecté (cookie "token" valide)
const requireAuth = (req, res, next) => {
    const token = req.cookies?.token

    if (!token) {
        return res.status(401).json({ message: "Vous devez être connecté" })
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET) // { id, name, role }
        next()
    } catch (error) {
        return res.status(401).json({ message: "Session invalide ou expirée" })
    }
}

// À utiliser APRÈS requireAuth : réserve la route aux admins
const requireAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Accès réservé aux administrateurs" })
    }
    next()
}

export { requireAuth, requireAdmin }
