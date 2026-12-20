import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

const STORAGE_KEY = 'es-shopping-cart'
const MAX_QUANTITY = 99 // même limite que le serveur

const loadCart = () => {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
        return Array.isArray(saved) ? saved : []
    } catch {
        return []
    }
}

export const CartProvider = ({ children }) => {
    const [items, setItems] = useState(loadCart)

    // Le panier survit au rechargement de la page
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        } catch {
            // stockage indisponible : le panier reste utilisable, mais ne sera pas sauvegardé
        }
    }, [items])

    const addItem = (product, quantity = 1) => {
        setItems(current => {
            const existing = current.find(item => item.id === product.id)
            if (existing) {
                return current.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: Math.min(item.quantity + quantity, MAX_QUANTITY) }
                        : item
                )
            }
            return [...current, {
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image_url: product.image_url,
                quantity: Math.min(quantity, MAX_QUANTITY)
            }]
        })
    }

    const updateQuantity = (id, quantity) => {
        const safe = Math.min(Math.max(quantity, 1), MAX_QUANTITY)
        setItems(current => current.map(item => (item.id === id ? { ...item, quantity: safe } : item)))
    }

    const removeItem = (id) => setItems(current => current.filter(item => item.id !== id))

    const clearCart = () => setItems([])

    const { count, total } = useMemo(() => ({
        count: items.reduce((sum, item) => sum + item.quantity, 0),
        total: items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    }), [items])

    return (
        <CartContext.Provider value={{ items, count, total, addItem, updateQuantity, removeItem, clearCart }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => useContext(CartContext)
