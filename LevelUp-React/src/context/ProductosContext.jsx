import React, { createContext, useContext, useState, useEffect } from 'react';
import { productoService } from '../services/ProductoService'; // Cambiado a productoService

const ProductosContext = createContext();

export const useProductos = () => {
  const context = useContext(ProductosContext);
  if (!context) {
    throw new Error('useProductos debe usarse dentro de ProductosProvider');
  }
  return context;
};

export const ProductosProvider = ({ children }) => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Cargar productos al inicializar
  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      setLoading(true);
      const productosData = await productoService.obtenerProductos(); // Cambiado a productoService
      setProductos(productosData);
      setError(null);
    } catch (err) {
      setError('Error al cargar productos');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const agregarProducto = async (producto) => {
    try {
      const nuevoProducto = await productoService.crearProducto(producto); // Cambiado a productoService
      setProductos(prev => [...prev, nuevoProducto]);
      return nuevoProducto;
    } catch (err) {
      setError('Error al agregar producto');
      throw err;
    }
  };

  const actualizarProducto = async (id, productoActualizado) => {
    try {
      const producto = await productoService.actualizarProducto(id, productoActualizado); // Cambiado a productoService
      setProductos(prev => prev.map(p => p.id === id ? producto : p));
      return producto;
    } catch (err) {
      setError('Error al actualizar producto');
      throw err;
    }
  };

  const eliminarProducto = async (id) => {
    try {
      await productoService.eliminarProducto(id); // Cambiado a productoService
      setProductos(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      setError('Error al eliminar producto');
      throw err;
    }
  };

  const value = {
    productos,
    loading,
    error,
    cargarProductos,
    agregarProducto,
    actualizarProducto,
    eliminarProducto
  };

  return (
    <ProductosContext.Provider value={value}>
      {children}
    </ProductosContext.Provider>
  );
};