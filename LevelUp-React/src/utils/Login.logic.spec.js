// src/utils/Login.logic.spec.js
// ======================================================
// Tests unitarios Jasmine para LoginLogic
// Ejecutables con Karma + Jasmine
// Cada función tiene 3 pruebas: válida, nula/incorrecta y caso borde.
// ======================================================

describe("LoginLogic", function () {

    // =========================================
    // 🔹 handleChange()
    // =========================================
    it("debe actualizar correctamente el campo del formulario", function () {
        var prev = { email: '', password: '' };
        var result = window.LoginLogic.handleChange(prev, 'email', 'test@correo.com');
        expect(result.email).toBe('test@correo.com');
    });

    it("debe retornar estado vacío si el estado anterior es inválido", function () {
        var result = window.LoginLogic.handleChange(null, 'email', 'test');
        expect(result).toEqual({ email: '', password: '' });
    });

    it("debe mantener el estado si no se proporciona nombre de campo", function () {
        var prev = { email: 'a@a.com', password: '123' };
        var result = window.LoginLogic.handleChange(prev, '', 'nuevo');
        expect(result).toEqual(prev);
    });

    // =========================================
    // 🔹 authenticateUser()
    // =========================================
    it("debe retornar un usuario válido con credenciales correctas", async function (done) {
        var result = await window.LoginLogic.authenticateUser('usuario@ejemplo.com', 'password123');
        expect(result).not.toBeNull();
        expect(result.email).toBe('usuario@ejemplo.com');
        done();
    });

    it("debe retornar null si las credenciales son incorrectas", async function (done) {
        var result = await window.LoginLogic.authenticateUser('fake@mail.com', 'badpass');
        expect(result).toBeNull();
        done();
    });

    it("debe retornar null si faltan parámetros", async function (done) {
        var result = await window.LoginLogic.authenticateUser('', '');
        expect(result).toBeNull();
        done();
    });

    // =========================================
    // 🔹 handleSubmit()
    // =========================================
    it("debe retornar éxito cuando las credenciales son válidas", async function (done) {
        var fakeForm = { email: 'usuario@ejemplo.com', password: 'password123' };
        var result = await window.LoginLogic.handleSubmit(fakeForm, window.LoginLogic.authenticateUser);
        expect(result.success).toBeTrue();
        expect(result.user.email).toBe('usuario@ejemplo.com');
        done();
    });

    it("debe retornar error si faltan campos en el formulario", async function (done) {
        var fakeForm = { email: '', password: '' };
        var result = await window.LoginLogic.handleSubmit(fakeForm, window.LoginLogic.authenticateUser);
        expect(result.success).toBeFalse();
        expect(result.error).toContain('completa todos los campos');
        done();
    });

    it("debe retornar error si la autenticación falla", async function (done) {
        var fakeForm = { email: 'wrong@mail.com', password: 'pass' };
        var result = await window.LoginLogic.handleSubmit(fakeForm, window.LoginLogic.authenticateUser);
        expect(result.success).toBeFalse();
        expect(result.error).toContain('Credenciales incorrectas');
        done();
    });
});
