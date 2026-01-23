// src/utils/Registro.logic.js
// ============================================================
// LÓGICA PURA DEL COMPONENTE Registro
// Todas las funciones están dentro de window.RegistroLogic
// para ser reutilizables y testeables con Jasmine + Karma.
// ============================================================

window.RegistroLogic = window.RegistroLogic || {};

/**
 * handleChange
 * Actualiza el estado del formulario en base al nombre y valor del input.
 * @param {Object} prevState - Estado previo del formulario.
 * @param {string} name - Nombre del campo a actualizar.
 * @param {string} value - Nuevo valor del campo.
 * @returns {Object} Nuevo estado actualizado.
 */
window.RegistroLogic.handleChange = function(prevState, name, value) {
    if (!prevState || typeof prevState !== 'object') return {};
    return {
        ...prevState,
        [name]: value
    };
};

/**
 * validateForm
 * Verifica si las contraseñas coinciden y cumplen los requisitos mínimos.
 * @param {Object} formData - Datos del formulario.
 * @returns {Object} Resultado con { valid: boolean, error: string }
 */
window.RegistroLogic.validateForm = function(formData) {
    if (!formData.password || !formData.confirmPassword) {
        return { valid: false, error: 'Debes ingresar y confirmar tu contraseña' };
    }
    if (formData.password !== formData.confirmPassword) {
        return { valid: false, error: 'Las contraseñas no coinciden' };
    }
    if (formData.password.length < 6) {
        return { valid: false, error: 'La contraseña debe tener al menos 6 caracteres' };
    }
    return { valid: true, error: '' };
};

/**
 * registerUser
 * Simula el registro del usuario y devuelve un objeto con los datos del nuevo usuario.
 * @param {Object} formData - Datos del formulario.
 * @returns {Promise<Object>} Objeto de usuario simulado.
 */
window.RegistroLogic.registerUser = async function(formData) {
    await new Promise(resolve => setTimeout(resolve, 1500));

    return {
        id: Date.now(),
        nombre: formData.nombre,
        email: formData.email,
        telefono: formData.telefono,
        direccion: formData.direccion,
        fechaRegistro: new Date().toISOString().split('T')[0]
    };
};

/**
 * handleSubmit
 * Controla el flujo principal del registro.
 * @param {Object} formData - Datos del formulario.
 * @param {Function} registerFn - Función asíncrona de registro.
 * @returns {Promise<Object>} Resultado del proceso: { success, error, user }
 */
window.RegistroLogic.handleSubmit = async function(formData, registerFn) {
    const validation = window.RegistroLogic.validateForm(formData);
    if (!validation.valid) {
        return { success: false, error: validation.error };
    }

    try {
        const newUser = await registerFn(formData);
        return { success: true, user: newUser };
    } catch (e) {
        return { success: false, error: 'Error en el registro. Intenta nuevamente.' };
    }
};
