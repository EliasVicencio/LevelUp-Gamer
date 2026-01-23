// src/App.jsx (CORREGIDO COMPLETAMENTE)
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ProductosProvider } from './context/ProductosContext';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import ProductosAdmin from './pages/admin/ProductosAdmin';
import Producto from './pages/Producto';
import NavBar from './components/NavBar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Contacto from './pages/Contacto';
import Login from './pages/Login';
import Registro from './pages/Registro';
import UserProfile from './pages/UserProfile';
import Carrito from './pages/Carrito';
import AdminLogin from './pages/admin/AdminLogin';
import DashboardAdmin from './pages/admin/DashboardAdmin';
import UsersAdmin from './pages/admin/UsersAdmin';
import Pedido from './pages/Pedido';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import TokenVerifier from './components/TokenVerifier';

// Importaciones de componentes faltantes (crea estos archivos después)
import Ofertas from './pages/Ofertas';
import MisPedidos from './pages/MisPedidos';
import HistorialPagos from './pages/HistorialPagos';
import Configuracion from './pages/Configuracion';
import MetodoPago from './pages/MetodoPago';
import PedidosAdmin from './pages/admin/PedidosAdmin';
import PagosAdmin from './pages/admin/PagosAdmin';

function App() {
  return (
    <AuthProvider>
      <ProductosProvider>
        <CartProvider>
          <Router>
            <TokenVerifier>
              <div className="App">
                <NavBar />
                <div className="main-content" style={{ minHeight: 'calc(100vh - 120px)' }}>
                  <Routes>
                    {/* Rutas públicas */}
                    <Route path="/" element={<Home />} />
                    <Route path="/productos" element={<Producto />} />
                    <Route path="/ofertas" element={<Ofertas />} />
                    <Route path="/contacto" element={<Contacto />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/registro" element={<Registro />} />
                    <Route path="/admin/login" element={<AdminLogin />} />

                    {/* Rutas protegidas para usuarios autenticados */}
                    <Route path="/pedido" element={
                      <ProtectedRoute>
                        <Pedido />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/metodo-pago" element={
                      <ProtectedRoute>
                        <MetodoPago />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/mi-cuenta" element={
                      <ProtectedRoute>
                        <UserProfile />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/mis-pedidos" element={
                      <ProtectedRoute>
                        <MisPedidos />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/historial-pagos" element={
                      <ProtectedRoute>
                        <HistorialPagos />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/configuracion" element={
                      <ProtectedRoute>
                        <Configuracion />
                      </ProtectedRoute>
                    } />
                    
                    <Route path="/carrito" element={
                      <ProtectedRoute>
                        <Carrito />
                      </ProtectedRoute>
                    } />

                    {/* Rutas de administración (solo para admins) */}
                    <Route path="/admin/dashboard" element={
                      <AdminRoute>
                        <DashboardAdmin />
                      </AdminRoute>
                    } />
                    
                    <Route path="/admin/productos" element={
                      <AdminRoute>
                        <ProductosAdmin />
                      </AdminRoute>
                    } />
                    
                    <Route path="/admin/usuarios" element={
                      <AdminRoute>
                        <UsersAdmin />
                      </AdminRoute>
                    } />
                    
                    <Route path="/admin/pedidos" element={
                      <AdminRoute>
                        <PedidosAdmin />
                      </AdminRoute>
                    } />
                    
                    <Route path="/admin/pagos" element={
                      <AdminRoute>
                        <PagosAdmin />
                      </AdminRoute>
                    } />

                    {/* Ruta por defecto/fallback */}
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </div>
                <Footer />
              </div>
            </TokenVerifier>
          </Router>
        </CartProvider>
      </ProductosProvider>
    </AuthProvider>
  );
}

export default App;