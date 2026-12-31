// LevelUp Gamer 2.0 - phase14 regression audit v1
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import DashboardAdmin from './DashboardAdmin';

const mockLogout = jest.fn();
let mockUser;
jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    logout: mockLogout,
    isAuthenticated: () => Boolean(mockUser),
    isAdmin: () => true,
    loading: false,
  }),
}));

function Location() {
  const location = useLocation();
  return <output data-testid="current-path">{location.pathname}</output>;
}
function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/admin/dashboard']}>
      <Location />
      <Routes>
        <Route path="/admin/dashboard" element={<DashboardAdmin />} />
        <Route path="/admin/login" element={<h1>Login de prueba</h1>} />
        <Route path="/admin/productos" element={<h1>Productos de prueba</h1>} />
        <Route path="/admin/usuarios" element={<h1>Usuarios de prueba</h1>} />
      </Routes>
    </MemoryRouter>
  );
}
function linkTo(path) {
  const link = screen.getAllByRole('link').find(a => a.getAttribute('href') === path);
  expect(link).toBeDefined();
  return link;
}
beforeEach(() => {
  mockLogout.mockReset();
  mockLogout.mockResolvedValue(undefined);
  mockUser = {
    id: 9, nombre: 'Elías QA', email: 'admin@example.test',
    rol: 'admin', estado: 'activo',
    fechaRegistro: '2025-01-01T12:00:00', ultimoAcceso: '2025-01-02T12:00:00',
  };
});
describe('DashboardAdmin - componente real', () => {
  test('muestra el panel administrativo', () => {
    renderDashboard();
    expect(screen.getAllByRole('heading').some(h => /panel|dashboard/i.test(h.textContent))).toBe(true);
  });
  test('muestra la identidad del administrador', () => {
    renderDashboard();
    expect(screen.getAllByText(/Elías/i).length).toBeGreaterThan(0);
  });
  test('permite navegar al inventario', async () => {
    renderDashboard();
    fireEvent.click(linkTo('/admin/productos'));
    expect(await screen.findByRole('heading', { name: 'Productos de prueba' })).toBeInTheDocument();
  });
  test('permite navegar a gestión de usuarios', async () => {
    renderDashboard();
    fireEvent.click(linkTo('/admin/usuarios'));
    expect(await screen.findByRole('heading', { name: 'Usuarios de prueba' })).toBeInTheDocument();
  });
  test('maneja fechas ausentes o inválidas sin mostrar Invalid Date', () => {
    mockUser.fechaRegistro = null;
    mockUser.ultimoAcceso = 'invalido';
    renderDashboard();
    expect(screen.queryByText(/Invalid Date|Fecha inválida/i)).not.toBeInTheDocument();
  });
  test('cierra la sesión mediante AuthContext y navega al login', async () => {
    renderDashboard();
    fireEvent.click(screen.getAllByRole('button', { name: /cerrar sesión|cerrar sesion|salir/i })[0]);
    await waitFor(() => expect(mockLogout).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole('heading', { name: 'Login de prueba' })).toBeInTheDocument();
  });
});
