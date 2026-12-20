import { Router } from "express"
import { createOrder, getMyOrders, getOrderById } from '../Controllers/order.controller.js'
import { requireAuth } from '../middlewares/auth.middleware.js'

const router = Router()

// Toutes les routes de commande nécessitent d'être connecté
router.use(requireAuth)

router.route('/').post(createOrder).get(getMyOrders)
router.route('/:id').get(getOrderById)

export default router
