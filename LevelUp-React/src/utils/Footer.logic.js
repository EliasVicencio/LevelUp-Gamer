// =====================================================
// 🔹 Lógica pura para el componente Footer
// =====================================================
// Se almacenan los datos dinámicos y utilidades del footer
// =====================================================

if (!window.FooterLogic) {
  window.FooterLogic = {};

  /**
   * Obtiene el año actual del sistema.
   * @returns {number} Año actual (por ejemplo, 2025)
   */
  window.FooterLogic.getCurrentYear = function () {
    var date = new Date();
    return date.getFullYear();
  };

  /**
   * Devuelve la información de contacto estándar.
   * @returns {string} Email de contacto
   */
  window.FooterLogic.getContactEmail = function () {
    return "info@levelupgamer.com";
  };

  /**
   * Devuelve un listado de redes sociales disponibles.
   * @returns {Array<string>} Lista de redes sociales
   */
  window.FooterLogic.getSocialNetworks = function () {
    return ["Facebook", "Twitter", "Instagram"];
  };
}
