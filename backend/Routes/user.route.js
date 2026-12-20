import { Router } from "express";
import {registerUser, loginUser,
        logoutUser, getMe
}
from '../Controllers/user.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

router.route("/inscription").post(registerUser)
router.route("/connexion").post(loginUser)
router.route("/deconnexion").post(logoutUser)
router.route("/moi").get(requireAuth, getMe)

export default router