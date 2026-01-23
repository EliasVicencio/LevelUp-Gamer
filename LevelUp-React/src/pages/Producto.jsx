import React, { useState, useEffect } from 'react';
import { useProductos } from '../context/ProductosContext';
import '../utils/Producto.logic.js';

export default function Producto() {
  const { productos, loading, error } = useProductos();
  const [carrito, setCarrito] = useState([]);

  useEffect(() => {
    setCarrito(window.ProductoLogic.cargarCarrito());
  }, []);

  useEffect(() => {
    window.ProductoLogic.guardarCarrito(carrito);
  }, [carrito]);

  const agregarAlCarrito = (id) => {
    setCarrito(window.ProductoLogic.agregarAlCarrito(carrito, productos, id));
  };

  if (loading) {
    return <div className="productos-container">Cargando productos...</div>;
  }

  if (error) {
    return <div className="productos-container">Error: {error}</div>;
  }

  return (
    <div className="productos-container">
      <h1>Productos disponibles</h1>
      <div className="productos-grid">
        {productos.map(producto => (
          <div key={producto.id} className="producto-card">
            <div className="producto-info">
              <h3 className="producto-nombre">{producto.nombre}</h3>
              <p className="producto-codigo">Código: {producto.codigo}</p>
              <p className="producto-precio">
                ${producto.precio.toLocaleString()}
              </p>
              {producto.descripcion && (
                <p className="producto-descripcion">{producto.descripcion}</p>
              )}
              <p className="producto-stock">Stock: {producto.stock || 0}</p>
            </div>
            <button
              className="agregar-btn"
              onClick={() => agregarAlCarrito(producto.id)}
              disabled={(producto.stock || 0) === 0}
            >
              {(producto.stock || 0) === 0 ? 'Sin Stock' : 'Agregar al carrito'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}