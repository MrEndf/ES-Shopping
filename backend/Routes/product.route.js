import { Router } from "express"
import {
    addProduct,
    getAllProducts,
    getProductById,
    updateProductById,
    deleteProductById,
    getCategories,
    getBestSellers
} from '../Controllers/product.controller.js'
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js'

const router = Router()

// Routes publiques
router.get('/getproducts', getAllProducts)
router.get('/categories', getCategories)
router.get('/best-sellers', getBestSellers)
router.get('/product/:id', getProductById)

// Routes réservées aux admins
router.post('/add', requireAuth, requireAdmin, addProduct)
router.patch('/update/:id', requireAuth, requireAdmin, updateProductById)
router.delete('/delete/:id', requireAuth, requireAdmin, deleteProductById)

export default router