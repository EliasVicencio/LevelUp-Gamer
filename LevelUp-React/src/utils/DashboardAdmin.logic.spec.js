// LevelUp Gamer 2.0 - phase14 regression audit v1

import './DashboardAdmin.logic';

describe('DashboardAdminLogic - contrato legado', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => jest.restoreAllMocks());

  test('recupera el email almacenado', () => {
    localStorage.setItem('adminEmail', 'admin@tienda.com');
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('admin@tienda.com');
  });
  test('usa Administrador si no hay email', () => {
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('Administrador');
  });
  test('usa Administrador si el email es una cadena vacía', () => {
    localStorage.setItem('adminEmail', '');
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('Administrador');
  });
  test('documenta que Storage convierte null en la cadena literal null', () => {
    localStorage.setItem('adminEmail', null);
    expect(localStorage.getItem('adminEmail')).toBe('null');
    // Contrato de la utilidad antigua, no de la sesión React actual.
    expect(window.DashboardAdminLogic.getAdminEmail()).toBe('null');
  });
  test('elimina las claves de admin y redirige al login', () => {
    localStorage.setItem('adminToken', 'token-de-prueba');
    localStorage.setItem('adminEmail', 'admin@tienda.com');
    const navigate = jest.fn();
    expect(window.DashboardAdminLogic.handleLogout(navigate)).toBe(true);
    expect(localStorage.getItem('adminToken')).toBeNull();
    expect(localStorage.getItem('adminEmail')).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/admin/login');
  });
  test('rechaza una función de navegación inválida', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(window.DashboardAdminLogic.handleLogout(null)).toBe(false);
  });
  test('maneja un fallo de Storage sin navegar', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Error simulado');
    });
    const navigate = jest.fn();
    expect(window.DashboardAdminLogic.handleLogout(navigate)).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });
});
