// src/utils/DashboardAdmin.logic.spec.js
// ------------------------------------------------------
// Pruebas unitarias para DashboardAdmin.logic.js
// Usando Jasmine + Karma
// ------------------------------------------------------

describe('DashboardAdminLogic', function () {

    // Limpieza antes de cada test
    beforeEach(function () {
        localStorage.clear();
    });

    // -------------------------------
    // 🧩 Tests para getAdminEmail
    // -------------------------------
    it('debería devolver el email almacenado en localStorage', function () {
        localStorage.setItem('adminEmail', 'admin@tienda.com');
        const result = window.DashboardAdminLogic.getAdminEmail();
        expect(result).toBe('admin@tienda.com');
    });

    it('debería devolver "Administrador" si no hay email almacenado', function () {
        const result = window.DashboardAdminLogic.getAdminEmail();
        expect(result).toBe('Administrador');
    });

    it('debería manejar valores inválidos en localStorage sin fallar', function () {
        localStorage.setItem('adminEmail', null);
        const result = window.DashboardAdminLogic.getAdminEmail();
        expect(result).toBe('Administrador');
    });

    // -------------------------------
    // 🧩 Tests para handleLogout
    // -------------------------------
    it('debería eliminar adminToken y adminEmail y redirigir correctamente', function () {
        localStorage.setItem('adminToken', 'token123');
        localStorage.setItem('adminEmail', 'admin@tienda.com');

        let redirectedTo = '';
        const mockNavigate = function (path) {
            redirectedTo = path;
        };

        const result = window.DashboardAdminLogic.handleLogout(mockNavigate);

        expect(localStorage.getItem('adminToken')).toBeNull();
        expect(localStorage.getItem('adminEmail')).toBeNull();
        expect(redirectedTo).toBe('/admin/login');
        expect(result).toBeTrue();
    });

    it('debería manejar correctamente cuando navigate no es una función', function () {
        const result = window.DashboardAdminLogic.handleLogout(null);
        expect(result).toBeFalse();
    });

    it('debería devolver false si ocurre un error inesperado durante el proceso', function () {
        spyOn(localStorage, 'removeItem').and.throwError('Error simulado');
        const mockNavigate = function () {};
        const result = window.DashboardAdminLogic.handleLogout(mockNavigate);
        expect(result).toBeFalse();
    });
});
