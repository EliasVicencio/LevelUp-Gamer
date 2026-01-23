// src/utils/NavBar.logic.js
// ======================================================
// Lógica pura del componente NavBar extraída a un módulo global.
// Todas las funciones se agrupan en window.NavBarLogic
// para facilitar su acceso desde el componente original.
// ======================================================

window.NavBarLogic = window.NavBarLogic || {};

/**
 * Cambia el estado de apertura del menú desplegable (dropdown)
 * @param {boolean} currentState - Estado actual del dropdown
 * @returns {boolean} Nuevo estado (true = abierto, false = cerrado)
 */
window.NavBarLogic.toggleDropdown = function (currentState) {
    if (typeof currentState !== 'boolean') return false;
    return !currentState;
};

/**
 * Cierra el menú desplegable
 * @returns {boolean} Siempre retorna false (dropdown cerrado)
 */
window.NavBarLogic.closeDropdown = function () {
    return false;
};

/**
 * Maneja clics fuera del dropdown para cerrarlo
 * @param {HTMLElement} dropdownRef - Referencia del elemento dropdown
 * @param {Event} event - Evento del click
 * @returns {boolean} true si se cerró el dropdown, false si se mantiene abierto
 */
window.NavBarLogic.handleClickOutside = function (dropdownRef, event) {
    if (!dropdownRef || !dropdownRef.current) return false;
    if (event && dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        return true; // Indica que debe cerrarse
    }
    return false;
};
