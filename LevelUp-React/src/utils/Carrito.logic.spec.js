// =====================================================
// 🧪 Tests Jasmine + Karma para CarritoLogic
// =====================================================
// Cada función se prueba con tres escenarios:
//  1. Caso válido
//  2. Entrada incorrecta/nula
//  3. Caso borde o límite
// =====================================================
import './Carrito.logic';

describe('🛒 CarritoLogic', function () {

  // --- aumentarCantidad ---
  it('debería aumentar la cantidad del producto indicado', function () {
    var carrito = [{ id: 1, cantidad: 1 }];
    var result = window.CarritoLogic.aumentarCantidad(carrito, 1);
    expect(result[0].cantidad).toBe(2);
  });

  it('no debería modificar el carrito si el id no existe', function () {
    var carrito = [{ id: 1, cantidad: 2 }];
    var result = window.CarritoLogic.aumentarCantidad(carrito, 99);
    expect(result).toEqual(carrito);
  });

  it('debería devolver array vacío si se pasa null', function () {
    var result = window.CarritoLogic.aumentarCantidad(null, 1);
    expect(result).toEqual([]);
  });

  // --- disminuirCantidad ---
  it('debería disminuir la cantidad si es mayor a 1', function () {
    var carrito = [{ id: 1, cantidad: 3 }];
    var result = window.CarritoLogic.disminuirCantidad(carrito, 1);
    expect(result[0].cantidad).toBe(2);
  });

  it('debería eliminar el producto si la cantidad llega a 1', function () {
    var carrito = [{ id: 1, cantidad: 1 }];
    var result = window.CarritoLogic.disminuirCantidad(carrito, 1);
    expect(result.length).toBe(0);
  });

  it('debería devolver el mismo carrito si el id no existe', function () {
    var carrito = [{ id: 1, cantidad: 2 }];
    var result = window.CarritoLogic.disminuirCantidad(carrito, 99);
    expect(result).toEqual(carrito);
  });

  // --- eliminarDelCarrito ---
  it('debería eliminar el producto indicado', function () {
    var carrito = [{ id: 1 }, { id: 2 }];
    var result = window.CarritoLogic.eliminarDelCarrito(carrito, 1);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe(2);
  });

  it('debería devolver el mismo carrito si id no existe', function () {
    var carrito = [{ id: 1 }];
    var result = window.CarritoLogic.eliminarDelCarrito(carrito, 99);
    expect(result).toEqual(carrito);
  });

  it('debería manejar carrito null devolviendo []', function () {
    var result = window.CarritoLogic.eliminarDelCarrito(null, 1);
    expect(result).toEqual([]);
  });

  // --- vaciarCarrito ---
  it('debería devolver un array vacío', function () {
    var result = window.CarritoLogic.vaciarCarrito();
    expect(result).toEqual([]);
  });

  it('debería devolver un nuevo array vacío siempre', function () {
    var result1 = window.CarritoLogic.vaciarCarrito();
    var result2 = window.CarritoLogic.vaciarCarrito();
    expect(result1).not.toBe(result2);
  });

  it('debería devolver [] incluso si se ignora el retorno', function () {
    var result = window.CarritoLogic.vaciarCarrito();
    expect(Array.isArray(result)).toBe(true);
  });

  // --- calcularTotal ---
  it('debería calcular correctamente el total', function () {
    var carrito = [{ precio: 10, cantidad: 2 }, { precio: 5, cantidad: 3 }];
    var total = window.CarritoLogic.calcularTotal(carrito);
    expect(total).toBe(35);
  });

  it('debería devolver 0 si el carrito está vacío', function () {
    var total = window.CarritoLogic.calcularTotal([]);
    expect(total).toBe(0);
  });

  it('debería devolver 0 si se pasa null', function () {
    var total = window.CarritoLogic.calcularTotal(null);
    expect(total).toBe(0);
  });
});
