import { Router } from "express"
import { searchByName, searchByCat, fullSearch } from '../Controllers/search.controller.js'

const router = Router()

router.route('/').get(fullSearch)
router.route('/name').get(searchByName)
router.route('/category').get(searchByCat)

export default router
