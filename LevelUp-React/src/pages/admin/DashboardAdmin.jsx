
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { normalizeRole } from '../../utils/roles';

const modules = [
    {
        title: '📦 Gestión de Productos',
        description: 'Administra el inventario de productos, precios y categorías.',
        color: 'primary',
        route: '/admin/productos',
        button: 'Gestionar Productos'
    },
    {
        title: '👥 Gestión de Usuarios',
        description: 'Administra usuarios, roles y permisos del sistema.',
        color: 'success',
        route: '/admin/usuarios',
        button: 'Gestionar Usuarios'
    },
    {
        title: '📋 Gestión de Pedidos',
        description: 'Consulta y administra los pedidos de los clientes.',
        color: 'primary',
        pending: true
    },
    {
        title: '💳 Gestión de Pagos',
        description: 'Consulta las transacciones y los estados de pago.',
        color: 'secondary',
        pending: true
    },
    {
        title: '📬 Mensajes de Contacto',
        description: 'Gestiona los mensajes recibidos de los clientes.',
        color: 'info',
        pending: true
    },
    {
        title: '📈 Estadísticas',
        description: 'Visualiza reportes y métricas de tu tienda.',
        color: 'warning',
        pending: true
    },
    {
        title: '👤 Mi Perfil',
        description: 'Actualiza tu información personal y contraseña.',
        color: 'secondary',
        route: '/mi-cuenta',
        button: 'Ver Perfil'
    }
];

const formatDate = (value, includeTime = false) => {
    if (!value) return 'No disponible';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'No disponible';
    }

    return includeTime
        ? date.toLocaleString('es-CL')
        : date.toLocaleDateString('es-CL');
};

export default function DashboardAdmin() {
    const navigate = useNavigate();
    const { user: currentUser, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/admin/login', { replace: true });
    };

    if (!currentUser) {
        return (
            <div className="container mt-5">
                <div className="text-center">
                    <div
                        className="spinner-border text-primary"
                        role="status"
                    >
                        <span className="visually-hidden">
                            Cargando...
                        </span>
                    </div>

                    <p className="mt-3">
                        Cargando información del usuario...
                    </p>
                </div>
            </div>
        );
    }

    const estado = String(currentUser.estado ?? '')
        .trim()
        .toLowerCase();

    const esActivo = ['activo', 'activado', 'activa']
        .includes(estado);

    return (
        <div className="container mt-4 mb-5">

            {/* Encabezado */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1>📊 Panel de Administración</h1>

                    <p className="text-muted mb-0">
                        Bienvenido,{' '}
                        <strong>
                            {currentUser.nombre || 'Administrador'}
                        </strong>
                    </p>
                </div>

                <div className="d-flex align-items-center gap-3">
                    <span className="badge bg-danger">
                        ADMINISTRADOR
                    </span>

                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={handleLogout}
                    >
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </div>

            {/* Módulos administrativos */}
            <div className="row g-4">

                {modules.map(module => (
                    <div
                        key={module.title}
                        className="col-lg-4 col-md-6"
                    >
                        <div
                            className={`card h-100 shadow-sm bg-${module.color} ${
                                module.color === 'warning'
                                    ? 'text-dark'
                                    : 'text-white'
                            }`}
                        >
                            <div className="card-body d-flex flex-column">

                                <h5 className="card-title">
                                    {module.title}
                                </h5>

                                <p className="card-text flex-grow-1">
                                    {module.description}
                                </p>

                                {module.pending ? (
                                    <div>
                                        <button
                                            type="button"
                                            className="btn btn-light"
                                            disabled
                                        >
                                            Próximamente
                                        </button>
                                    </div>
                                ) : (
                                    <div>
                                        <Link
                                            to={module.route}
                                            className="btn btn-light"
                                        >
                                            {module.button}
                                        </Link>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                ))}

            </div>

            {/* Información del sistema */}
            <div className="card mt-4 shadow-sm">
                <div className="card-body">

                    <h5 className="mb-4">
                        📋 Información del Sistema
                    </h5>

                    <div className="row">

                        <div className="col-md-6">
                            <p>
                                <strong>Usuario:</strong>{' '}
                                {currentUser.nombre || 'No disponible'}
                            </p>

                            <p>
                                <strong>Email:</strong>{' '}
                                {currentUser.email || 'No disponible'}
                            </p>

                            <p>
                                <strong>Rol:</strong>{' '}

                                <span className="badge bg-danger">
                                    {normalizeRole(currentUser.rol) === 'admin'
                                        ? 'Administrador'
                                        : normalizeRole(currentUser.rol)}
                                </span>
                            </p>
                        </div>

                        <div className="col-md-6">
                            <p>
                                <strong>Estado:</strong>{' '}

                                <span
                                    className={`badge ${
                                        esActivo
                                            ? 'bg-success'
                                            : 'bg-secondary'
                                    }`}
                                >
                                    {esActivo
                                        ? 'Activo'
                                        : estado || 'No disponible'}
                                </span>
                            </p>

                            <p>
                                <strong>Fecha de Registro:</strong>{' '}
                                {formatDate(currentUser.fechaRegistro)}
                            </p>

                            <p>
                                <strong>Último Acceso:</strong>{' '}
                                {formatDate(
                                    currentUser.ultimoAcceso,
                                    true
                                )}
                            </p>
                        </div>

                    </div>
                </div>
            </div>

        </div>
    );
}
