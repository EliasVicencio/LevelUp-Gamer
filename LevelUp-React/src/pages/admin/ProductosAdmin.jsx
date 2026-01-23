import React, { useState } from 'react';
import { useProductos } from '../../context/ProductosContext';

export default function ProductosAdmin() {
  const { productos, agregarProducto, actualizarProducto, eliminarProducto, loading, error } = useProductos();

  const [nuevoProducto, setNuevoProducto] = useState({
    codigo: "",
    nombre: "",
    categoria: "",
    precio: 0,
    descripcion: "",
    stock: 0
  });

  const [editando, setEditando] = useState(null);

  // Función para eliminar producto
  const handleEliminarProducto = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este producto?')) {
      try {
        await eliminarProducto(id);
      } catch (error) {
        alert('Error al eliminar producto: ' + error.message);
      }
    }
  };

  // Función para editar producto
  const iniciarEdicion = (producto) => {
    setEditando(producto);
    setNuevoProducto({
      codigo: producto.codigo,
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: producto.precio,
      descripcion: producto.descripcion || "",
      stock: producto.stock || 0
    });
  };

  const cancelarEdicion = () => {
    setEditando(null);
    setNuevoProducto({
      codigo: "",
      nombre: "",
      categoria: "",
      precio: 0,
      descripcion: "",
      stock: 0
    });
  };

  // Función para agregar/actualizar producto
  const handleGuardarProducto = async () => {
    try {
      if (editando) {
        await actualizarProducto(editando.id, nuevoProducto);
        cancelarEdicion();
      } else {
        await agregarProducto(nuevoProducto);
        setNuevoProducto({
          codigo: "",
          nombre: "",
          categoria: "",
          precio: 0,
          descripcion: "",
          stock: 0
        });
      }
    } catch (error) {
      alert('Error al guardar producto: ' + error.message);
    }
  };

  // Manejar cambios en el formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNuevoProducto(prevState => ({
      ...prevState,
      [name]: name === 'precio' || name === 'stock' ? parseFloat(value) || 0 : value
    }));
  };

  if (loading) {
    return <div className="container mt-4">Cargando productos...</div>;
  }

  return (
    <div className="container mt-4">
      <h1 className="mb-4">📦 Panel de Control de Productos</h1>
      
      {error && <div className="alert alert-danger">{error}</div>}

      {/* Formulario para agregar/editar producto */}
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0">
            {editando ? '✏️ Editar Producto' : '➕ Agregar Nuevo Producto'}
          </h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                name="codigo"
                placeholder="Código"
                value={nuevoProducto.codigo}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                name="nombre"
                placeholder="Nombre del producto"
                value={nuevoProducto.nombre}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-2">
              <input
                type="text"
                className="form-control"
                name="categoria"
                placeholder="Categoría"
                value={nuevoProducto.categoria}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                name="precio"
                placeholder="Precio"
                value={nuevoProducto.precio}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-2">
              <input
                type="number"
                className="form-control"
                name="stock"
                placeholder="Stock"
                value={nuevoProducto.stock}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                name="descripcion"
                placeholder="Descripción"
                value={nuevoProducto.descripcion}
                onChange={handleInputChange}
              />
            </div>
            <div className="col-md-2">
              <button 
                className="btn btn-primary w-100"
                onClick={handleGuardarProducto}
                disabled={!nuevoProducto.nombre || !nuevoProducto.codigo || !nuevoProducto.categoria}
              >
                {editando ? 'Actualizar' : 'Agregar'}
              </button>
            </div>
            {editando && (
              <div className="col-md-2">
                <button 
                  className="btn btn-secondary w-100"
                  onClick={cancelarEdicion}
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabla de productos */}
      <div className="card">
        <div className="card-header">
          <h5 className="mb-0">📋 Lista de Productos</h5>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead className="table-dark">
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((producto) => (
                  <tr key={producto.id}>
                    <td className="fw-bold">{producto.codigo}</td>
                    <td>{producto.nombre}</td>
                    <td>
                      <span className="badge bg-secondary">{producto.categoria}</span>
                    </td>
                    <td>${producto.precio.toLocaleString('es-CL')}</td>
                    <td>{producto.stock}</td>
                    <td>
                      <button 
                        className="btn btn-warning btn-sm me-2"
                        onClick={() => iniciarEdicion(producto)}
                      >
                        ✏️ Editar
                      </button>
                      <button 
                        className="btn btn-danger btn-sm"
                        onClick={() => handleEliminarProducto(producto.id)}
                      >
                        🗑️ Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="row mt-4">
        <div className="col-md-3">
          <div className="card text-white bg-primary">
            <div className="card-body">
              <h5>Total Productos</h5>
              <h3>{productos.length}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-success">
            <div className="card-body">
              <h5>Precio Promedio</h5>
              <h3>${Math.round(productos.reduce((acc, p) => acc + p.precio, 0) / (productos.length || 1)).toLocaleString('es-CL')}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-info">
            <div className="card-body">
              <h5>Categorías</h5>
              <h3>{new Set(productos.map(p => p.categoria)).size}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-white bg-warning">
            <div className="card-body">
              <h5>Stock Total</h5>
              <h3>{productos.reduce((acc, p) => acc + (p.stock || 0), 0)}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}