// =====================================================
// 🔹 Lógica pura extraída del componente React Carrito
// =====================================================
// Todas las funciones se agrupan en window.CarritoLogic
// para ser reutilizadas y testeadas sin depender del JSX
// =====================================================

if (!window.CarritoLogic) {
  window.CarritoLogic = {};

  /**
   * Aumenta la cantidad de un producto en el carrito.
   * @param {Array} carrito - Lista de productos [{id, nombre, cantidad, precio}]
   * @param {number} id - ID del producto a aumentar
   * @returns {Array} Nuevo carrito actualizado
   */
  window.CarritoLogic.aumentarCantidad = function (carrito, id) {
    if (!Array.isArray(carrito) || typeof id === 'undefined') return carrito || [];
    return carrito.map(item =>
      item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item
    );
  };

  /**
   * Disminuye la cantidad de un producto. Si llega a 0, se elimina.
   * @param {Array} carrito - Lista de productos
   * @param {number} id - ID del producto a disminuir
   * @returns {Array} Nuevo carrito actualizado
   */
  window.CarritoLogic.disminuirCantidad = function (carrito, id) {
    if (!Array.isArray(carrito) || typeof id === 'undefined') return carrito || [];
    const item = carrito.find(i => i.id === id);
    if (!item) return carrito;
    if (item.cantidad > 1) {
      return carrito.map(i =>
        i.id === id ? { ...i, cantidad: i.cantidad - 1 } : i
      );
    } else {
      return window.CarritoLogic.eliminarDelCarrito(carrito, id);
    }
  };

  /**
   * Elimina un producto completamente del carrito.
   * @param {Array} carrito - Lista de productos
   * @param {number} id - ID del producto a eliminar
   * @returns {Array} Carrito filtrado sin el producto
   */
  window.CarritoLogic.eliminarDelCarrito = function (carrito, id) {
    if (!Array.isArray(carrito) || typeof id === 'undefined') return carrito || [];
    return carrito.filter(item => item.id !== id);
  };

  /**
   * Vacía todo el carrito.
   * @returns {Array} Carrito vacío []
   */
  window.CarritoLogic.vaciarCarrito = function () {
    return [];
  };

  /**
   * Calcula el total del carrito sumando precio * cantidad.
   * @param {Array} carrito - Lista de productos
   * @returns {number} Total del carrito
   */
  window.CarritoLogic.calcularTotal = function (carrito) {
    if (!Array.isArray(carrito)) return 0;
    return carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  };
}
