// =====================================================
// 🧪 Tests Jasmine + Karma para ProductoLogic
// =====================================================
// Cada función se prueba con tres escenarios:
//  1. Caso válido
//  2. Entrada incorrecta/nula
//  3. Caso borde o duplicado
// =====================================================
import './Producto.logic';

describe('🛍️ ProductoLogic', function () {

  var productos = [
    { id: 1, nombre: "Teclado", precio: 25000 },
    { id: 2, nombre: "Mouse", precio: 10000 }
  ];

  // --- agregarAlCarrito ---
  it('debería agregar un nuevo producto al carrito vacío', function () {
    var result = window.ProductoLogic.agregarAlCarrito([], productos, 1);
    expect(result.length).toBe(1);
    expect(result[0].cantidad).toBe(1);
    expect(result[0].id).toBe(1);
  });

  it('debería incrementar cantidad si el producto ya existe', function () {
    var carrito = [{ id: 1, nombre: "Teclado", precio: 25000, cantidad: 1 }];
    var result = window.ProductoLogic.agregarAlCarrito(carrito, productos, 1);
    expect(result[0].cantidad).toBe(2);
  });

  it('debería devolver el mismo carrito si el id no existe', function () {
    var carrito = [{ id: 1, nombre: "Teclado", precio: 25000, cantidad: 1 }];
    var result = window.ProductoLogic.agregarAlCarrito(carrito, productos, 99);
    expect(result).toEqual(carrito);
  });

  it('debería devolver [] si se pasan parámetros inválidos', function () {
    var result = window.ProductoLogic.agregarAlCarrito(null, null, null);
    expect(result).toEqual([]);
  });

  // --- cargarCarrito ---
  it('debería devolver el carrito guardado en localStorage', function () {
    var data = [{ id: 1, cantidad: 2 }];
    localStorage.setItem('carrito', JSON.stringify(data));
    var result = window.ProductoLogic.cargarCarrito();
    expect(result).toEqual(data);
  });

  it('debería devolver [] si localStorage tiene datos inválidos', function () {
    localStorage.setItem('carrito', 'no-json');
    var result = window.ProductoLogic.cargarCarrito();
    expect(result).toEqual([]);
  });

  it('debería devolver [] si localStorage está vacío', function () {
    localStorage.removeItem('carrito');
    var result = window.ProductoLogic.cargarCarrito();
    expect(result).toEqual([]);
  });

  // --- guardarCarrito ---
  it('debería guardar el carrito en localStorage', function () {
    var carrito = [{ id: 1, cantidad: 3 }];
    window.ProductoLogic.guardarCarrito(carrito);
    var stored = JSON.parse(localStorage.getItem('carrito'));
    expect(stored).toEqual(carrito);
  });

  it('no debería guardar nada si no se pasa un array', function () {
    localStorage.removeItem('carrito');
    window.ProductoLogic.guardarCarrito(null);
    var stored = localStorage.getItem('carrito');
    expect(stored).toBeNull();
  });

  it('debería sobrescribir correctamente el carrito anterior', function () {
    var carrito = [{ id: 1, cantidad: 1 }];
    localStorage.setItem('carrito', JSON.stringify([{ id: 2, cantidad: 5 }]));
    window.ProductoLogic.guardarCarrito(carrito);
    var stored = JSON.parse(localStorage.getItem('carrito'));
    expect(stored).toEqual(carrito);
  });

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });
});
