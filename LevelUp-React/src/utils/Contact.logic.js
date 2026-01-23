// =====================================================
// 🔹 Lógica pura extraída del componente React Contact
// =====================================================
// Todas las funciones se agrupan en window.ContactLogic
// para ser reutilizadas y testeadas sin depender del JSX
// =====================================================

if (!window.ContactLogic) {
  window.ContactLogic = {};

  /**
   * Valida si el valor tiene formato de email válido.
   * @param {string} v - Valor a validar
   * @returns {boolean} true si es válido, false si no
   */
  window.ContactLogic.isEmail = function (v) {
    if (typeof v !== 'string') return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
  };

  /**
   * Valida si el teléfono es válido (opcional).
   * Acepta vacío o + seguido de 7 a 15 dígitos.
   * @param {string} v - Número de teléfono
   * @returns {boolean} true si es válido o vacío, false si no
   */
  window.ContactLogic.isPhone = function (v) {
    if (typeof v !== 'string') return false;
    return !v || /^\+?\d{7,15}$/.test(v.trim());
  };

  /**
   * Valida todos los campos del formulario de contacto.
   * @param {Object} values - {name, email, phone, message}
   * @returns {Object} errores encontrados por campo
   */
  window.ContactLogic.validate = function (values) {
    if (typeof values !== 'object' || !values) return {
      name: "El nombre es obligatorio.",
      email: "El email es obligatorio.",
      message: "El mensaje es obligatorio."
    };

    var e = {};
    if (!values.name || !values.name.trim()) e.name = "El nombre es obligatorio.";

    if (!values.email || !values.email.trim()) {
      e.email = "El email es obligatorio.";
    } else if (!window.ContactLogic.isEmail(values.email)) {
      e.email = "Formato de email no válido.";
    }

    if (!window.ContactLogic.isPhone(values.phone || '')) {
      e.phone = "El teléfono debe tener 7 a 15 dígitos (opcional).";
    }

    if (!values.message || !values.message.trim()) e.message = "El mensaje es obligatorio.";

    return e;
  };

  /**
   * Simula el envío del formulario y devuelve el estado actualizado.
   * Si hay errores, no cambia valores; si no, limpia y marca como enviado.
   * @param {Object} values - valores actuales del formulario
   * @returns {Object} {errors, sent, newValues}
   */
  window.ContactLogic.onSubmit = function (values) {
    var eobj = window.ContactLogic.validate(values);
    if (Object.keys(eobj).length) {
      return { errors: eobj, sent: false, newValues: values };
    }
    console.log("Datos validados:", values);
    return { errors: {}, sent: true, newValues: { name: "", email: "", phone: "", message: "" } };
  };
}
