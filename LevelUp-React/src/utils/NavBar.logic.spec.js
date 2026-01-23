// src/utils/NavBar.logic.spec.js
// ======================================================
// Tests unitarios Jasmine para NavBarLogic
// Ejecutables con Karma + Jasmine
// Cada función tiene 3 pruebas: válida, nula/incorrecta y caso borde.
// ======================================================

describe("NavBarLogic", function () {

    // =========================================
    // 🔹 toggleDropdown()
    // =========================================
    it("debe invertir correctamente el estado actual del dropdown", function () {
        var result = window.NavBarLogic.toggleDropdown(true);
        expect(result).toBe(false);
    });

    it("debe retornar false si el valor de entrada no es booleano", function () {
        var result = window.NavBarLogic.toggleDropdown("no_boolean");
        expect(result).toBe(false);
    });

    it("debe retornar true cuando el estado inicial es false", function () {
        var result = window.NavBarLogic.toggleDropdown(false);
        expect(result).toBe(true);
    });

    // =========================================
    // 🔹 closeDropdown()
    // =========================================
    it("debe cerrar siempre el dropdown (retornar false)", function () {
        var result = window.NavBarLogic.closeDropdown();
        expect(result).toBe(false);
    });

    it("debe retornar false incluso si se pasa argumento inválido", function () {
        var result = window.NavBarLogic.closeDropdown("invalido");
        expect(result).toBe(false);
    });

    it("debe retornar false como valor por defecto", function () {
        var result = window.NavBarLogic.closeDropdown();
        expect(typeof result).toBe("boolean");
        expect(result).toBe(false);
    });

    // =========================================
    // 🔹 handleClickOutside()
    // =========================================
    it("debe retornar true si el clic fue fuera del dropdown", function () {
        var mockRef = { current: { contains: function () { return false; } } };
        var mockEvent = { target: {} };
        var result = window.NavBarLogic.handleClickOutside(mockRef, mockEvent);
        expect(result).toBe(true);
    });

    it("debe retornar false si el clic fue dentro del dropdown", function () {
        var mockRef = { current: { contains: function () { return true; } } };
        var mockEvent = { target: {} };
        var result = window.NavBarLogic.handleClickOutside(mockRef, mockEvent);
        expect(result).toBe(false);
    });

    it("debe retornar false si la referencia es nula o inválida", function () {
        var result = window.NavBarLogic.handleClickOutside(null, {});
        expect(result).toBe(false);
    });
});
