// src/utils/DashboardAdmin.logic.js
// ------------------------------------------------------
// Lógica pura del componente DashboardAdmin
// Todas las funciones están encapsuladas en window.DashboardAdminLogic
// para evitar conflictos globales.
// ------------------------------------------------------

window.DashboardAdminLogic = window.DashboardAdminLogic || (function () {
    /**
     * Obtiene el correo del administrador almacenado en localStorage.
     * Si no existe, devuelve 'Administrador' por defecto.
     * @returns {string} Correo electrónico del administrador o 'Administrador'
     */
    const getAdminEmail = function () {
        const email = localStorage.getItem('adminEmail');
        return email || 'Administrador';
    };

    /**
     * Cierra la sesión del administrador.
     * Elimina los datos del administrador del localStorage
     * y redirige al login administrativo usando navigate('/admin/login').
     * @param {Function} navigate - Función de navegación de react-router-dom
     */
    const handleLogout = function (navigate) {
        if (typeof navigate !== 'function') {
            console.error('navigate debe ser una función válida');
            return false;
        }
        try {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminEmail');
            navigate('/admin/login');
            return true;
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
            return false;
        }
    };

    // Exporta las funciones
    return {
        getAdminEmail: getAdminEmail,
        handleLogout: handleLogout
    };
})();
