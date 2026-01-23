import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/AuthService';

export default function DashboardAdmin() {
    const navigate = useNavigate();
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        // Verificar que el usuario sea admin
        if (!authService.isAuthenticated()) {
            navigate('/login');
            return;
        }
        
        if (!authService.isAdmin()) {
            console.warn('⚠️ Usuario no es administrador, redirigiendo...');
            navigate('/');
        }
    }, [navigate]);

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    if (!currentUser) {
        return (
            <div className="container mt-5">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                    <p className="mt-3">Verificando permisos...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>📊 Panel de Administración</h1>
                    <p className="text-muted">Bienvenido, <strong>{currentUser.nombre}</strong></p>
                </div>
                <div>
                    <span className="me-3">Rol: <span className="badge bg-danger">ADMIN</span></span>
                    <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </div>

            <div className="row">
                <div className="col-md-4 mb-4">
                    <div className="card text-white bg-primary">
                        <div className="card-body">
                            <h5 className="card-title">📦 Gestión de Productos</h5>
                            <p className="card-text">Administra el inventario de productos, precios y categorías.</p>
                            <Link to="/admin/productos" className="btn btn-light">
                                Gestionar Productos
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="col-md-4 mb-4">
                    <div className="card text-white bg-success">
                        <div className="card-body">
                            <h5 className="card-title">👥 Gestión de Usuarios</h5>
                            <p className="card-text">Administra usuarios, roles y permisos del sistema.</p>
                            <Link to="/admin/usuarios" className="btn btn-light">
                                Gestionar Usuarios
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="col-md-4 mb-4">
                    <div className="card text-white bg-info">
                        <div className="card-body">
                            <h5 className="card-title">📬 Mensajes de Contacto</h5>
                            <p className="card-text">Gestiona los mensajes recibidos de los clientes.</p>
                            <Link to="/admin/contactos" className="btn btn-light">
                                Ver Mensajes
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-md-6 mb-4">
                    <div className="card text-white bg-warning">
                        <div className="card-body">
                            <h5 className="card-title">📈 Estadísticas</h5>
                            <p className="card-text">Visualiza reportes y métricas de tu tienda.</p>
                            <Link to="/admin/estadisticas" className="btn btn-light">
                                Ver Estadísticas
                            </Link>
                        </div>
                    </div>
                </div>

                <div className="col-md-6 mb-4">
                    <div className="card text-white bg-secondary">
                        <div className="card-body">
                            <h5 className="card-title">👤 Mi Perfil</h5>
                            <p className="card-text">Actualiza tu información personal y contraseña.</p>
                            <Link to="/perfil" className="btn btn-light">
                                Ver Perfil
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card mt-4">
                <div className="card-body">
                    <h5>📋 Información del Sistema</h5>
                    <div className="row">
                        <div className="col-md-6">
                            <p><strong>Usuario:</strong> {currentUser.nombre}</p>
                            <p><strong>Email:</strong> {currentUser.email}</p>
                            <p><strong>Rol:</strong> <span className="badge bg-success">{currentUser.rol}</span></p>
                        </div>
                        <div className="col-md-6">
                            <p><strong>Estado:</strong> <span className="badge bg-success">{currentUser.estado}</span></p>
                            <p><strong>Fecha de Registro:</strong> {new Date(currentUser.fechaRegistro).toLocaleDateString()}</p>
                            <p><strong>Último Acceso:</strong> {currentUser.ultimoAcceso ? new Date(currentUser.ultimoAcceso).toLocaleString() : 'No disponible'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}