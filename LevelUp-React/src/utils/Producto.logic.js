// =====================================================
// 🔹 Lógica pura extraída del componente React Producto
// =====================================================
// Todas las funciones se agrupan en window.ProductoLogic
// para ser reutilizadas y testeadas sin depender del JSX
// =====================================================

if (!window.ProductoLogic) {
  window.ProductoLogic = {};

  /**
   * Agrega un producto al carrito. Si ya existe, incrementa su cantidad.
   * @param {Array} carrito - Lista actual del carrito
   * @param {Array} productos - Catálogo de productos [{id, nombre, precio}]
   * @param {number} id - ID del producto a agregar
   * @returns {Array} Nuevo carrito actualizado
   */
  window.ProductoLogic.agregarAlCarrito = function (carrito, productos, id) {
    if (!Array.isArray(carrito) || !Array.isArray(productos) || typeof id !== 'number') {
      return carrito || [];
    }

    var producto = productos.find(p => p.id === id);
    if (!producto) return carrito;

    var itemExistente = carrito.find(item => item.id === id);

    if (itemExistente) {
      // Si el producto ya está en el carrito, incrementa la cantidad
      return carrito.map(item =>
        item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item
      );
    } else {
      // Si no está, lo agrega con cantidad inicial = 1
      return [...carrito, { ...producto, cantidad: 1 }];
    }
  };

  /**
   * Carga un carrito guardado en localStorage.
   * @returns {Array} Carrito guardado o []
   */
  window.ProductoLogic.cargarCarrito = function () {
    try {
      var guardado = JSON.parse(localStorage.getItem('carrito')) || [];
      return Array.isArray(guardado) ? guardado : [];
    } catch (e) {
      return [];
    }
  };

  /**
   * Guarda el carrito actual en localStorage.
   * @param {Array} carrito - Lista de productos a guardar
   */
  window.ProductoLogic.guardarCarrito = function (carrito) {
    if (!Array.isArray(carrito)) return;
    localStorage.setItem('carrito', JSON.stringify(carrito));
  };
}
