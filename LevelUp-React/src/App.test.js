// LevelUp Gamer 2.0 - phase14 regression audit v1

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

// Real App + BrowserRouter + guards. Stub page bodies and session providers:
// no service requests; these are routing tests, not page/backend tests.
let mockSession;
jest.mock('./context/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => mockSession,
}));
jest.mock('./context/ProductosContext', () => ({
  ProductosProvider: ({ children }) => children,
}));
jest.mock('./context/CartContext', () => ({
  CartProvider: ({ children }) => children,
}));
jest.mock('./components/NavBar', () => () => null);
jest.mock('./components/Footer', () => () => null);
jest.mock('./components/TokenVerifier', () => ({ children }) => children);

jest.mock("./pages/Home", () => () => "PAGE:Home");
jest.mock("./pages/Producto", () => () => "PAGE:Producto");
jest.mock("./pages/Ofertas", () => () => "PAGE:Ofertas");
jest.mock("./pages/Contacto", () => () => "PAGE:Contacto");
jest.mock("./pages/Login", () => () => "PAGE:Login");
jest.mock("./pages/Registro", () => () => "PAGE:Registro");
jest.mock("./pages/admin/AdminLogin", () => () => "PAGE:admin/AdminLogin");
jest.mock("./pages/Pedido", () => () => "PAGE:Pedido");
jest.mock("./pages/MetodoPago", () => () => "PAGE:MetodoPago");
jest.mock("./pages/UserProfile", () => () => "PAGE:UserProfile");
jest.mock("./pages/MisPedidos", () => () => "PAGE:MisPedidos");
jest.mock("./pages/HistorialPagos", () => () => "PAGE:HistorialPagos");
jest.mock("./pages/Configuracion", () => () => "PAGE:Configuracion");
jest.mock("./pages/admin/DashboardAdmin", () => () => "PAGE:admin/DashboardAdmin");
jest.mock("./pages/admin/ProductosAdmin", () => () => "PAGE:admin/ProductosAdmin");
jest.mock("./pages/admin/UsersAdmin", () => () => "PAGE:admin/UsersAdmin");
jest.mock("./pages/admin/PedidosAdmin", () => () => "PAGE:admin/PedidosAdmin");
jest.mock("./pages/admin/PagosAdmin", () => () => "PAGE:admin/PagosAdmin");
jest.mock("./pages/Carrito", () => () => "PAGE:Carrito");
const publicRoutes = [["/", "Home"], ["/productos", "Producto"], ["/ofertas", "Ofertas"], ["/contacto", "Contacto"], ["/login", "Login"], ["/registro", "Registro"], ["/admin/login", "admin/AdminLogin"]];
const privateRoutes = [["/pedido", "Pedido"], ["/metodo-pago", "MetodoPago"], ["/mi-cuenta", "UserProfile"], ["/mis-pedidos", "MisPedidos"], ["/historial-pagos", "HistorialPagos"], ["/configuracion", "Configuracion"]];
const adminRoutes = [["/admin/dashboard", "admin/DashboardAdmin"], ["/admin/productos", "admin/ProductosAdmin"], ["/admin/usuarios", "admin/UsersAdmin"], ["/admin/pedidos", "admin/PedidosAdmin"], ["/admin/pagos", "admin/PagosAdmin"]];
function session(role, loading = false) {
  mockSession = {
    user: role ? { id: 1, nombre: 'QA', rol: role } : null,
    loading,
    isAuthenticated: () => Boolean(role),
    isAdmin: () => role === 'admin',
    logout: jest.fn(),
  };
}
function open(path, role = null, loading = false) {
  session(role, loading);
  window.history.replaceState({}, '', path);
  render(<App />);
}
async function expectPage(path, page) {
  expect(await screen.findByText('PAGE:' + page)).toBeInTheDocument();
  await waitFor(() => expect(window.location.pathname).toBe(path));
}
afterEach(() => window.history.replaceState({}, '', '/'));

describe('App - matriz de rutas reales', () => {
  test.each(publicRoutes)('ruta pública %s', async (path, page) => {
    open(path);
    await expectPage(path, page);
  });
  test.each(privateRoutes)('cliente autenticado accede a %s', async (path, page) => {
    open(path, 'cliente');
    await expectPage(path, page);
  });
  test.each(privateRoutes)('visitante no accede a %s', async (path, page) => {
    open(path);
    await expectPage('/login', 'Login');
    expect(screen.queryByText('PAGE:' + page)).not.toBeInTheDocument();
  });
  test.each(adminRoutes)('admin accede a %s', async (path, page) => {
    open(path, 'admin');
    await expectPage(path, page);
  });
  test.each(adminRoutes)('cliente no accede a %s', async (path, page) => {
    open(path, 'cliente');
    await expectPage('/', 'Home');
    expect(screen.queryByText('PAGE:' + page)).not.toBeInTheDocument();
  });
  test.each(adminRoutes)('visitante no accede a %s', async (path, page) => {
    open(path);
    await expectPage('/admin/login', 'admin/AdminLogin');
    expect(screen.queryByText('PAGE:' + page)).not.toBeInTheDocument();
  });
  test('un usuario autenticado puede abrir el carrito', async () => {
    open('/carrito', 'cliente');
    await expectPage('/carrito', 'Carrito');
  });
  test('una ruta desconocida vuelve al inicio', async () => {
    open('/ruta-qa-inexistente');
    await expectPage('/', 'Home');
  });
  test.each(['/mi-cuenta', '/admin/dashboard'])('no muestra página privada durante carga de sesión: %s', path => {
    open(path, null, true);
    expect(screen.queryByText(/^PAGE:/)).not.toBeInTheDocument();
    expect(window.location.pathname).toBe(path);
  });
});
