import db from '../config/db.js'
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const SALT_ROUNDS = 12
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const getCookieOptions = () => ({
    httpOnly: true,                                   // JavaScript du navigateur ne peut pas lire le cookie
    secure: process.env.NODE_ENV === "production",    // HTTPS uniquement en production
    sameSite: "lax",
    maxAge: 3 * 24 * 60 * 60 * 1000                   // 3 jours
})

//Inscription de l'utilisateur
const registerUser = async (req, res) => {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Tous les champs sont obligatoires" })
    }

    const cleanName = String(name).trim()
    const cleanEmail = String(email).trim().toLowerCase()
    const cleanPassword = String(password)

    if (cleanName.length < 2 || cleanName.length > 100) {
        return res.status(400).json({ message: "Le nom doit contenir entre 2 et 100 caractères" })
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
        return res.status(400).json({ message: "Adresse email invalide" })
    }
    // bcrypt ignore tout ce qui dépasse 72 caractères, d'où la limite
    if (cleanPassword.length < 8 || cleanPassword.length > 72) {
        return res.status(400).json({ message: "Le mot de passe doit contenir entre 8 et 72 caractères" })
    }

    try {
        const hash = await bcrypt.hash(cleanPassword, SALT_ROUNDS)

        // Le rôle n'est JAMAIS lu depuis req.body : il vaut 'client' par défaut en base
        const sql = "INSERT INTO login (name, email, password) VALUES (?, ?, ?)"
        await db.execute(sql, [cleanName, cleanEmail, hash])

        res.status(201).json({ message: "Inscription réussie" })
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "Un compte existe déjà avec cet email" })
        }
        console.error("Erreur lors de l'inscription:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Connexion de l'utilisateur
const loginUser = async (req, res) => {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ message: "Tous les champs doivent être remplis" })
    }

    try {
        const sql = "SELECT id, name, email, password, role FROM login WHERE email = ?"
        const [rows] = await db.execute(sql, [String(email).trim().toLowerCase()])
        const user = rows[0]

        const passwordOk = user && await bcrypt.compare(String(password), user.password)

        // Même message dans les deux cas : on ne révèle pas si l'email existe
        if (!passwordOk) {
            return res.status(401).json({ message: "Email ou mot de passe incorrect" })
        }

        const token = jwt.sign(
            { id: user.id, name: user.name, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "3d" }
        )

        res.cookie("token", token, getCookieOptions())
        res.status(200).json({
            message: "Connexion réussie",
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        })
    } catch (error) {
        console.error("Erreur lors de la connexion:", error)
        res.status(500).json({ message: "Erreur interne du serveur" })
    }
}

//Déconnexion
const logoutUser = (req, res) => {
    const { maxAge, ...options } = getCookieOptions()
    res.clearCookie("token", options)
    res.status(200).json({ message: "Déconnexion réussie" })
}

//Infos de l'utilisateur connecté (utile pour React au chargement de la page)
const getMe = (req, res) => {
    res.status(200).json({ user: req.user })
}

export { registerUser, loginUser, logoutUser, getMe }
