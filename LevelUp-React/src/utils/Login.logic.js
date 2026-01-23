// src/utils/Login.logic.js
// ======================================================
// Lógica pura del componente Login extraída a un módulo global.
// Todas las funciones se agrupan en window.LoginLogic
// para facilitar su uso desde el componente original.
// ======================================================

window.LoginLogic = window.LoginLogic || {};

/**
 * Maneja los cambios en los inputs del formulario.
 * Actualiza el estado de formData según el nombre y valor del campo.
 * @param {Object} prevState - Estado anterior del formulario.
 * @param {string} name - Nombre del campo (email o password).
 * @param {string} value - Valor actual del campo.
 * @returns {Object} Nuevo estado de formData actualizado.
 */
window.LoginLogic.handleChange = function (prevState, name, value) {
    if (!prevState || typeof prevState !== 'object') return { email: '', password: '' };
    if (!name) return prevState;

    return {
        ...prevState,
        [name]: value
    };
};

/**
 * Simula la autenticación de usuario (mock).
 * Compara las credenciales con usuarios predefinidos.
 * @param {string} email - Correo del usuario.
 * @param {string} password - Contraseña del usuario.
 * @returns {Promise<Object|null>} Objeto del usuario (sin password) o null si falla.
 */
window.LoginLogic.authenticateUser = async function (email, password) {
    if (!email || !password) return null;

    await new Promise(resolve => setTimeout(resolve, 1000));

    const users = [
        { id: 1, nombre: 'Juan Pérez', email: 'usuario@ejemplo.com', password: 'password123', telefono: '+56912345678', direccion: 'Av. Principal 123, Santiago', fechaNacimiento: '1990-05-15' },
        { id: 2, nombre: 'María González', email: 'maria@ejemplo.com', password: 'password123', telefono: '+56987654321', direccion: 'Calle Secundaria 456, Valparaíso', fechaNacimiento: '1985-08-22' }
    ];

    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }
    return null;
};

/**
 * Maneja el envío del formulario de login.
 * Valida campos, ejecuta la autenticación y devuelve un objeto con el resultado.
 * @param {Object} formData - Datos del formulario.
 * @param {Function} authFn - Función de autenticación.
 * @returns {Promise<Object>} Resultado con éxito o error.
 */
window.LoginLogic.handleSubmit = async function (formData, authFn) {
    if (!formData || !formData.email || !formData.password) {
        return { success: false, error: 'Por favor, completa todos los campos' };
    }

    try {
        const user = await authFn(formData.email, formData.password);
        if (user) {
            return { success: true, user: user, error: '' };
        } else {
            return { success: false, error: 'Credenciales incorrectas. Usa: usuario@ejemplo.com / password123' };
        }
    } catch (err) {
        return { success: false, error: 'Error al iniciar sesión. Intenta nuevamente.' };
    }
};
