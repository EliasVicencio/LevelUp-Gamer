// =====================================================
// 🧪 Tests Jasmine + Karma para ContactLogic
// =====================================================
// Cada función se prueba con tres escenarios:
//  1. Caso válido
//  2. Entrada incorrecta/nula
//  3. Caso borde
// =====================================================

describe('📧 ContactLogic', function () {

  // --- isEmail ---
  it('debería validar un email correcto', function () {
    expect(window.ContactLogic.isEmail('test@example.com')).toBeTrue();
  });

  it('debería rechazar un email sin @', function () {
    expect(window.ContactLogic.isEmail('usuarioexample.com')).toBeFalse();
  });

  it('debería devolver false si no es string', function () {
    expect(window.ContactLogic.isEmail(null)).toBeFalse();
  });

  // --- isPhone ---
  it('debería aceptar un teléfono válido con + y dígitos', function () {
    expect(window.ContactLogic.isPhone('+56912345678')).toBeTrue();
  });

  it('debería aceptar vacío como válido', function () {
    expect(window.ContactLogic.isPhone('')).toBeTrue();
  });

  it('debería rechazar un teléfono con letras', function () {
    expect(window.ContactLogic.isPhone('+56abc')).toBeFalse();
  });

  // --- validate ---
  it('debería devolver errores si faltan campos obligatorios', function () {
    var values = { name: '', email: '', phone: '', message: '' };
    var result = window.ContactLogic.validate(values);
    expect(result.name).toBeDefined();
    expect(result.email).toBeDefined();
    expect(result.message).toBeDefined();
  });

  it('debería aceptar datos correctos sin devolver errores', function () {
    var values = { name: 'Juan', email: 'juan@test.com', phone: '+56911111111', message: 'Hola' };
    var result = window.ContactLogic.validate(values);
    expect(Object.keys(result).length).toBe(0);
  });

  it('debería marcar error si el email tiene formato incorrecto', function () {
    var values = { name: 'Ana', email: 'ana@', phone: '', message: 'ok' };
    var result = window.ContactLogic.validate(values);
    expect(result.email).toContain('Formato');
  });

  // --- onSubmit ---
  it('debería devolver sent=true si los datos son válidos', function () {
    var values = { name: 'Pedro', email: 'pedro@test.com', phone: '', message: 'Hola' };
    var res = window.ContactLogic.onSubmit(values);
    expect(res.sent).toBeTrue();
    expect(res.errors).toEqual({});
  });

  it('debería devolver errores si hay campos vacíos', function () {
    var values = { name: '', email: '', phone: '', message: '' };
    var res = window.ContactLogic.onSubmit(values);
    expect(Object.keys(res.errors).length).toBeGreaterThan(0);
    expect(res.sent).toBeFalse();
  });

  it('debería devolver el mismo objeto si hay errores', function () {
    var values = { name: '', email: 'mal', phone: 'abc', message: '' };
    var res = window.ContactLogic.onSubmit(values);
    expect(res.newValues).toEqual(values);
  });
});
