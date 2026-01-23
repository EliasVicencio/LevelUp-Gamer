import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/AuthService';
import '../utils/Carrito.logic.js';

export default function Carrito() {
    const [carrito, setCarrito] = useState([]);
    const navigate = useNavigate();

    // Verificar autenticación y cargar carrito
    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/login');
            return;
        }
        
        const carritoGuardado = JSON.parse(localStorage.getItem('carrito')) || [];
        setCarrito(carritoGuardado);
    }, [navigate]);

    // Guardar carrito en localStorage cuando cambie
    useEffect(() => {
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }, [carrito]);

    const aumentarCantidad = (id) => {
        setCarrito(window.CarritoLogic.aumentarCantidad(carrito, id));
    };

    const disminuirCantidad = (id) => {
        setCarrito(window.CarritoLogic.disminuirCantidad(carrito, id));
    };

    const eliminarDelCarrito = (id) => {
        setCarrito(window.CarritoLogic.eliminarDelCarrito(carrito, id));
    };

    const vaciarCarrito = () => {
        setCarrito(window.CarritoLogic.vaciarCarrito());
    };

    const calcularTotal = () => {
        return window.CarritoLogic.calcularTotal(carrito);
    };

    const procederAlPago = () => {
        if (carrito.length === 0) {
            alert('El carrito está vacío');
            return;
        }
        alert('¡Funcionalidad de pago en desarrollo!');
    };

    const user = authService.getCurrentUser();

    return (
        <div className="container mt-4">
            <div className="row">
                <div className="col-md-8">
                    <div className="card">
                        <div className="card-header">
                            <h2 className="mb-0">🛒 Carrito de Compras</h2>
                            <small className="text-muted">Usuario: {user?.nombre}</small>
                        </div>
                        <div className="card-body">
                            {carrito.length === 0 ? (
                                <div className="text-center py-4">
                                    <p className="text-muted">El carrito está vacío</p>
                                    <button 
                                        className="btn btn-primary"
                                        onClick={() => navigate('/productos')}
                                    >
                                        Ir a Productos
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="table-responsive">
                                        <table className="table">
                                            <thead>
                                                <tr>
                                                    <th>Producto</th>
                                                    <th>Precio</th>
                                                    <th>Cantidad</th>
                                                    <th>Subtotal</th>
                                                    <th>Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {carrito.map(item => (
                                                    <tr key={item.id}>
                                                        <td>
                                                            <strong>{item.nombre}</strong>
                                                        </td>
                                                        <td>${item.precio.toLocaleString()}</td>
                                                        <td>
                                                            <div className="btn-group">
                                                                <button 
                                                                    className="btn btn-outline-secondary btn-sm"
                                                                    onClick={() => disminuirCantidad(item.id)}
                                                                >
                                                                    -
                                                                </button>
                                                                <span className="px-3">{item.cantidad}</span>
                                                                <button 
                                                                    className="btn btn-outline-secondary btn-sm"
                                                                    onClick={() => aumentarCantidad(item.id)}
                                                                >
                                                                    +
                                                                </button>
                                                            </div>
                                                        </td>
                                                        <td>${(item.precio * item.cantidad).toLocaleString()}</td>
                                                        <td>
                                                            <button 
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() => eliminarDelCarrito(item.id)}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    
                                    <div className="d-flex justify-content-between align-items-center mt-3">
                                        <button 
                                            className="btn btn-outline-danger"
                                            onClick={vaciarCarrito}
                                        >
                                            Vaciar Carrito
                                        </button>
                                        <div className="text-end">
                                            <h4>Total: ${calcularTotal().toLocaleString()}</h4>
                                            <button 
                                                className="btn btn-success btn-lg"
                                                onClick={procederAlPago}
                                            >
                                                Proceder al Pago
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                
                {/* Resumen del pedido */}
                {carrito.length > 0 && (
                    <div className="col-md-4">
                        <div className="card">
                            <div className="card-header">
                                <h5 className="mb-0">Resumen del Pedido</h5>
                            </div>
                            <div className="card-body">
                                <p><strong>Productos:</strong> {carrito.reduce((acc, item) => acc + item.cantidad, 0)}</p>
                                <p><strong>Subtotal:</strong> ${calcularTotal().toLocaleString()}</p>
                                <p><strong>Envío:</strong> $0</p>
                                <hr />
                                <h5>Total: ${calcularTotal().toLocaleString()}</h5>
                                <button 
                                    className="btn btn-primary w-100 mt-3"
                                    onClick={procederAlPago}
                                >
                                    Finalizar Compra
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}