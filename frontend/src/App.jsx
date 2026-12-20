import { useEffect } from 'react'
import { Routes, Route, Outlet, useLocation } from 'react-router-dom'

import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

import Navbar from './Components/Navbar'
import Footer from './Components/Footer'
import ProtectedRoute from './Components/ProtectedRoute'

import Home from './Pages/Home'
import Products from './Pages/Products'
import ProductDetail from './Pages/ProductDetail'
import Cart from './Pages/Cart'
import Orders from './Pages/Orders'
import Admin from './Pages/Admin'
import Login from './Pages/Login'
import Inscription from './Pages/Inscription'
import About from './Pages/About'
import Contact from './Pages/Contact'
import NotFound from './Pages/NotFound'



// Remonte en haut de la page à chaque changement de page
const ScrollToTop = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Structure commune à toutes les pages : navbar, contenu, footer
const Layout = () => (
  <div className="app">
    <Navbar />
    <main className="main">
      <Outlet />
    </main>
    <Footer />
  </div>
)

const App = () => (
  <AuthProvider>
    <CartProvider>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/inscription" element={<Inscription />} />

          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </CartProvider>
  </AuthProvider>
)

export default App
