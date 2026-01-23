// =====================================================
// 🧪 Tests Jasmine + Karma para FooterLogic
// =====================================================
// Cada función tiene 3 casos: válido, nulo, borde
// =====================================================

describe('🧾 FooterLogic', function () {

  // --- getCurrentYear ---
  it('debería devolver el año actual', function () {
    var result = window.FooterLogic.getCurrentYear();
    var current = new Date().getFullYear();
    expect(result).toBe(current);
  });

  it('debería devolver un número válido', function () {
    var result = window.FooterLogic.getCurrentYear();
    expect(typeof result).toBe('number');
  });

  it('no debería devolver un año pasado o futuro', function () {
    var result = window.FooterLogic.getCurrentYear();
    var current = new Date().getFullYear();
    expect(result).toBeGreaterThanOrEqual(current);
    expect(result).toBeLessThanOrEqual(current);
  });

  // --- getContactEmail ---
  it('debería devolver el email de contacto correcto', function () {
    var result = window.FooterLogic.getContactEmail();
    expect(result).toBe('info@levelupgamer.com');
  });

  it('debería contener el símbolo @', function () {
    var result = window.FooterLogic.getContactEmail();
    expect(result.includes('@')).toBeTrue();
  });

  it('no debería estar vacío', function () {
    var result = window.FooterLogic.getContactEmail();
    expect(result.length).toBeGreaterThan(0);
  });

  // --- getSocialNetworks ---
  it('debería devolver un array de redes sociales', function () {
    var result = window.FooterLogic.getSocialNetworks();
    expect(Array.isArray(result)).toBeTrue();
  });

  it('debería incluir "Facebook"', function () {
    var result = window.FooterLogic.getSocialNetworks();
    expect(result).toContain('Facebook');
  });

  it('no debería devolver un array vacío', function () {
    var result = window.FooterLogic.getSocialNetworks();
    expect(result.length).toBeGreaterThan(0);
  });
});
