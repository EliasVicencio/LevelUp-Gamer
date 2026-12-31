
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usuarioService } from '../../services/UsuarioService';
import { authService } from '../../services/AuthService';
import { useAuth } from '../../context/AuthContext';
import { normalizeRole, isAdminRole } from '../../utils/roles';

// Normalizar estados de usuario
const normalizeStatus = (status) => {
    const value = String(status ?? '').trim().toLowerCase();

    if (['activo', 'activado', 'activa'].includes(value)) {
        return 'activo';
    }

    return value === 'inactive' ? 'inactivo' : value;
};

const isActiveStatus = (status) => {
    return normalizeStatus(status) === 'activo';
};

// Evitar divisiones por cero
const calculatePercentage = (value, total) => {
    return total > 0
        ? Math.round((value / total) * 100)
        : 0;
};

// Etiqueta de estado
const getStatusBadge = (estado) => {
    const config = {
        activo: {
            class: 'bg-success',
            text: 'Activo'
        },
        inactivo: {
            class: 'bg-secondary',
            text: 'Inactivo'
        },
        bloqueado: {
            class: 'bg-danger',
            text: 'Bloqueado'
        }
    };

    const badgeConfig = config[normalizeStatus(estado)] || {
        class: 'bg-secondary',
        text: 'Desconocido'
    };

    return (
        <span className={`badge ${badgeConfig.class}`}>
            {badgeConfig.text}
        </span>
    );
};

// Etiqueta de rol
const getRoleBadge = (rol) => {
    const config = {
        admin: {
            class: 'bg-danger',
            text: 'Administrador'
        },
        cliente: {
            class: 'bg-primary',
            text: 'Cliente'
        },
        moderador: {
            class: 'bg-warning text-dark',
            text: 'Moderador'
        }
    };

    const badgeConfig = config[normalizeRole(rol)] || {
        class: 'bg-secondary',
        text: 'Desconocido'
    };

    return (
        <span className={`badge ${badgeConfig.class}`}>
            {badgeConfig.text}
        </span>
    );
};

export default function UsersAdmin() {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('all');
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const navigate = useNavigate();
    const { user, logout } = useAuth();

    const currentUser = user || authService.getCurrentUser();

    // Cargar usuarios desde el backend
    const cargarUsuarios = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const usuariosData = await usuarioService.obtenerUsuarios();

            if (!Array.isArray(usuariosData)) {
                throw new Error(
                    'El servidor devolvió un formato de usuarios inválido'
                );
            }

            setUsers(usuariosData);

        } catch (err) {
            setError(
                err.message ||
                'Error al cargar usuarios. Verifica la conexión con el servidor.'
            );

            setUsers([]);

        } finally {
            setLoading(false);
        }
    }, []);

    // Carga inicial y validación de acceso
    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/admin/login', { replace: true });
            return;
        }

        if (!authService.isAdmin()) {
            navigate('/', { replace: true });
            return;
        }

        cargarUsuarios();

    }, [navigate, cargarUsuarios]);

    // Limpiar mensajes de éxito automáticamente
    useEffect(() => {
        if (!success) return;

        const timeout = setTimeout(() => {
            setSuccess('');
        }, 3000);

        return () => clearTimeout(timeout);

    }, [success]);

    // Estadísticas calculadas desde los usuarios
    const stats = useMemo(() => {
        const total = users.length;

        const activos = users.filter(
            u => isActiveStatus(u.estado)
        ).length;

        const admins = users.filter(
            u => isAdminRole(u.rol)
        ).length;

        const usuarios = users.filter(
            u => normalizeRole(u.rol) === 'cliente'
        ).length;

        const moderadores = users.filter(
            u => normalizeRole(u.rol) === 'moderador'
        ).length;

        return {
            total,
            activos,
            admins,
            usuarios,
            moderadores,
            inactivos: total - activos
        };

    }, [users]);

    // Filtrar usuarios por búsqueda y rol
    const filteredUsers = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();

        return users.filter(usuario => {
            const matchesSearch =
                !term ||
                String(usuario.nombre ?? '')
                    .toLowerCase()
                    .includes(term) ||
                String(usuario.email ?? '')
                    .toLowerCase()
                    .includes(term) ||
                String(usuario.telefono ?? '')
                    .includes(term);

            const matchesRole =
                selectedRole === 'all' ||
                normalizeRole(usuario.rol) === selectedRole;

            return matchesSearch && matchesRole;
        });

    }, [users, searchTerm, selectedRole]);

    // Identificar al usuario de la sesión actual
    const isCurrentUser = (usuario) => {
        if (!currentUser) return false;

        const sameId =
            currentUser.id != null &&
            usuario.id != null &&
            String(currentUser.id) === String(usuario.id);

        const sameEmail =
            Boolean(currentUser.email && usuario.email) &&
            currentUser.email.toLowerCase() ===
                usuario.email.toLowerCase();

        return sameId || sameEmail;
    };

    // Eliminar usuario
    const handleEliminarUsuario = async (usuario) => {
        if (processing) return;

        if (isCurrentUser(usuario)) {
            setError('No puedes eliminar tu propia cuenta.');
            return;
        }

        if (isAdminRole(usuario.rol)) {
            setError('No está permitido eliminar administradores.');
            return;
        }

        const confirmed = window.confirm(
            `¿Estás seguro de que quieres eliminar a ${usuario.nombre || usuario.email}?`
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError('');
            setSuccess('');

            await usuarioService.eliminarUsuario(usuario.id);

            await cargarUsuarios();

            setSuccess('Usuario eliminado correctamente.');

        } catch (err) {
            setError(err.message || 'Error al eliminar usuario.');

        } finally {
            setProcessing(false);
        }
    };

    // Cambiar estado del usuario
    const handleCambiarEstado = async (usuario) => {
        if (processing) return;

        if (isCurrentUser(usuario)) {
            setError('No puedes modificar el estado de tu propia cuenta.');
            return;
        }

        if (normalizeStatus(usuario.estado) === 'bloqueado') {
            setError('Los usuarios bloqueados requieren una revisión específica.');
            return;
        }

        if (
            isAdminRole(usuario.rol) &&
            isActiveStatus(usuario.estado) &&
            users.filter(
                u => isAdminRole(u.rol) && isActiveStatus(u.estado)
            ).length <= 1
        ) {
            setError('No puedes desactivar al último administrador activo.');
            return;
        }

        const nuevoEstado = isActiveStatus(usuario.estado)
            ? 'INACTIVO'
            : 'ACTIVO';

        const confirmed = window.confirm(
            `¿Deseas cambiar el estado de ${usuario.nombre || usuario.email} a ${nuevoEstado}?`
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError('');
            setSuccess('');

            await usuarioService.cambiarEstadoUsuario(
                usuario.id,
                nuevoEstado
            );

            await cargarUsuarios();

            setSuccess(`Estado cambiado a ${nuevoEstado.toLowerCase()}.`);

        } catch (err) {
            setError(err.message || 'Error al cambiar estado.');

        } finally {
            setProcessing(false);
        }
    };

    // Cambiar rol del usuario
    const handleCambiarRol = async (usuario) => {
        if (processing) return;

        if (isCurrentUser(usuario)) {
            setError('No puedes modificar tu propio rol.');
            return;
        }

        if (
            isAdminRole(usuario.rol) &&
            (
                stats.admins <= 1 ||
                (
                    isActiveStatus(usuario.estado) &&
                    users.filter(
                        u => isAdminRole(u.rol) && isActiveStatus(u.estado)
                    ).length <= 1
                )
            )
        ) {
            setError('No puedes quitar los permisos al último administrador disponible.');
            return;
        }

        const nuevoRol = isAdminRole(usuario.rol)
            ? 'cliente'
            : 'admin';

        const confirmed = window.confirm(
            `¿Deseas cambiar el rol de ${usuario.nombre || usuario.email} a ${nuevoRol}?`
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError('');
            setSuccess('');

            await usuarioService.cambiarRolUsuario(
                usuario.id,
                nuevoRol
            );

            await cargarUsuarios();

            setSuccess(`Rol cambiado a ${nuevoRol}.`);

        } catch (err) {
            setError(err.message || 'Error al cambiar rol.');

        } finally {
            setProcessing(false);
        }
    };

    // Cerrar sesión mediante AuthContext
    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    // Pantalla de carga
    if (loading) {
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
                        Cargando usuarios...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4">

            {/* Header */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1>👥 Gestión de Usuarios</h1>

                    <p className="text-muted">
                        Administra los usuarios registrados en la plataforma
                    </p>

                    <small className="text-muted">
                        Usuario actual:{' '}
                        <strong>
                            {currentUser?.nombre || 'Administrador'}
                        </strong>

                        {currentUser?.email && (
                            <> ({currentUser.email})</>
                        )}
                    </small>
                </div>

                <div className="d-flex gap-2">
                    <Link
                        to="/mi-cuenta"
                        className="btn btn-outline-primary btn-sm"
                    >
                        👤 Mi Perfil
                    </Link>

                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={handleLogout}
                    >
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </div>

            {/* Mensaje de error */}
            {error && (
                <div
                    className="alert alert-danger alert-dismissible fade show"
                    role="alert"
                >
                    <strong>❌ Error:</strong> {error}

                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Cerrar mensaje"
                        onClick={() => setError('')}
                    />
                </div>
            )}

            {/* Mensaje de éxito */}
            {success && (
                <div
                    className="alert alert-success alert-dismissible fade show"
                    role="alert"
                >
                    <strong>✅ Éxito:</strong> {success}

                    <button
                        type="button"
                        className="btn-close"
                        aria-label="Cerrar mensaje"
                        onClick={() => setSuccess('')}
                    />
                </div>
            )}

            {/* Estadísticas */}
            <div className="row mb-4 g-3">

                <div className="col-md-3 col-sm-6">
                    <div className="card text-white bg-primary h-100">
                        <div className="card-body">
                            <h5 className="card-title">
                                Total Usuarios
                            </h5>

                            <h2 className="card-text">
                                {stats.total}
                            </h2>

                            <small className="opacity-75">
                                Usuarios en el sistema
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-3 col-sm-6">
                    <div className="card text-white bg-success h-100">
                        <div className="card-body">
                            <h5 className="card-title">
                                Usuarios Activos
                            </h5>

                            <h2 className="card-text">
                                {stats.activos}
                            </h2>

                            <small className="opacity-75">
                                {calculatePercentage(
                                    stats.activos,
                                    stats.total
                                )}% del total
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-3 col-sm-6">
                    <div className="card text-white bg-info h-100">
                        <div className="card-body">
                            <h5 className="card-title">
                                Administradores
                            </h5>

                            <h2 className="card-text">
                                {stats.admins}
                            </h2>

                            <small className="opacity-75">
                                {calculatePercentage(
                                    stats.admins,
                                    stats.total
                                )}% del total
                            </small>
                        </div>
                    </div>
                </div>

                <div className="col-md-3 col-sm-6">
                    <div className="card text-dark bg-warning h-100">
                        <div className="card-body">
                            <h5 className="card-title">
                                Clientes
                            </h5>

                            <h2 className="card-text">
                                {stats.usuarios}
                            </h2>

                            <small className="opacity-75">
                                {calculatePercentage(
                                    stats.usuarios,
                                    stats.total
                                )}% del total
                            </small>
                        </div>
                    </div>
                </div>

            </div>

            {/* Controles de búsqueda y filtros */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row g-3">

                        <div className="col-md-8">
                            <div className="input-group">

                                <span className="input-group-text">
                                    🔍
                                </span>

                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar por nombre, email o teléfono..."
                                    aria-label="Buscar usuarios"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                    }}
                                />

                                {searchTerm && (
                                    <button
                                        className="btn btn-outline-secondary"
                                        type="button"
                                        onClick={() => setSearchTerm('')}
                                    >
                                        ✕ Limpiar
                                    </button>
                                )}

                            </div>
                        </div>

                        <div className="col-md-4">
                            <select
                                className="form-select"
                                aria-label="Filtrar por rol"
                                value={selectedRole}
                                onChange={(e) => {
                                    setSelectedRole(e.target.value);
                                }}
                            >
                                <option value="all">
                                    👥 Todos los roles
                                </option>

                                <option value="cliente">
                                    👤 Clientes
                                </option>

                                <option value="admin">
                                    👑 Administradores
                                </option>

                                <option value="moderador">
                                    🛡️ Moderadores
                                </option>
                            </select>
                        </div>

                    </div>
                </div>
            </div>

            {/* Tabla de usuarios */}
            <div className="card mb-4">
                <div className="card-body">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">

                        <h5 className="card-title mb-0">
                            👥 Usuarios ({filteredUsers.length} de {users.length})
                        </h5>

                        <div className="d-flex gap-2">

                            <button
                                className="btn btn-outline-secondary btn-sm"
                                onClick={cargarUsuarios}
                                disabled={loading || processing}
                            >
                                🔄 Actualizar
                            </button>

                            <Link
                                to="/admin/dashboard"
                                className="btn btn-outline-primary btn-sm"
                            >
                                ← Volver al Dashboard
                            </Link>

                        </div>
                    </div>

                    <div className="table-responsive">
                        <table className="table table-striped table-hover align-middle">

                            <thead className="table-dark">
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Email</th>
                                    <th>Teléfono</th>
                                    <th>Rol</th>
                                    <th>Estado</th>
                                    <th>Fecha Registro</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="text-center py-4"
                                        >
                                            <div className="text-muted">

                                                <i className="bi bi-people fs-1" />

                                                <p className="mt-2 mb-0">
                                                    {error
                                                        ? 'No fue posible cargar los usuarios'
                                                        : 'No se encontraron usuarios'}
                                                </p>

                                                {(searchTerm || selectedRole !== 'all') && (
                                                    <small>
                                                        <button
                                                            className="btn btn-link p-0"
                                                            onClick={() => {
                                                                setSearchTerm('');
                                                                setSelectedRole('all');
                                                            }}
                                                        >
                                                            Limpiar filtros
                                                        </button>
                                                    </small>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map(usuario => {
                                        const esAdmin = isAdminRole(usuario.rol);
                                        const esActivo = isActiveStatus(usuario.estado);
                                        const esUsuarioActual = isCurrentUser(usuario);

                                        const esUltimoAdmin =
                                            esAdmin && stats.admins <= 1;

                                        const esUltimoAdminActivo =
                                            esAdmin &&
                                            esActivo &&
                                            users.filter(
                                                u =>
                                                    isAdminRole(u.rol) &&
                                                    isActiveStatus(u.estado)
                                            ).length <= 1;

                                        const esBloqueado =
                                            normalizeStatus(usuario.estado) === 'bloqueado';

                                        return (
                                            <tr key={usuario.id}>

                                                <td className="fw-bold">
                                                    #{usuario.id}
                                                </td>

                                                {/* Nombre */}
                                                <td>
                                                    <div className="d-flex align-items-center">

                                                        <div
                                                            className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2 flex-shrink-0"
                                                            style={{
                                                                width: '30px',
                                                                height: '30px'
                                                            }}
                                                        >
                                                            <span className="text-white fw-bold">
                                                                {usuario.nombre
                                                                    ? usuario.nombre.charAt(0).toUpperCase()
                                                                    : 'U'}
                                                            </span>
                                                        </div>

                                                        <div>
                                                            <div>
                                                                {usuario.nombre || 'Sin nombre'}

                                                                {esUsuarioActual && (
                                                                    <span className="badge bg-secondary ms-2">
                                                                        Tú
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <small className="text-muted">
                                                                {usuario.direccion || 'Sin dirección'}
                                                            </small>
                                                        </div>

                                                    </div>
                                                </td>

                                                {/* Email */}
                                                <td>
                                                    {usuario.email || 'No especificado'}
                                                </td>

                                                {/* Teléfono */}
                                                <td>
                                                    {usuario.telefono || 'No especificado'}
                                                </td>

                                                {/* Rol */}
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">

                                                        {getRoleBadge(usuario.rol)}

                                                        <button
                                                            className="btn btn-sm btn-outline-secondary"
                                                            onClick={() => {
                                                                handleCambiarRol(usuario);
                                                            }}
                                                            title={
                                                                esAdmin
                                                                    ? 'Cambiar a cliente'
                                                                    : 'Cambiar a administrador'
                                                            }
                                                            aria-label={
                                                                esAdmin
                                                                    ? 'Cambiar a cliente'
                                                                    : 'Cambiar a administrador'
                                                            }
                                                            disabled={
                                                                processing ||
                                                                esUsuarioActual ||
                                                                esUltimoAdmin ||
                                                                esUltimoAdminActivo
                                                            }
                                                        >
                                                            {esAdmin ? '⬇️' : '⬆️'}
                                                        </button>

                                                    </div>
                                                </td>

                                                {/* Estado */}
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">

                                                        {getStatusBadge(usuario.estado)}

                                                        <button
                                                            className={`btn btn-sm ${
                                                                esActivo
                                                                    ? 'btn-outline-warning'
                                                                    : 'btn-outline-success'
                                                            }`}
                                                            onClick={() => {
                                                                handleCambiarEstado(usuario);
                                                            }}
                                                            title={
                                                                esActivo
                                                                    ? 'Desactivar usuario'
                                                                    : 'Activar usuario'
                                                            }
                                                            aria-label={
                                                                esActivo
                                                                    ? 'Desactivar usuario'
                                                                    : 'Activar usuario'
                                                            }
                                                            disabled={
                                                                processing ||
                                                                esUsuarioActual ||
                                                                esUltimoAdminActivo ||
                                                                esBloqueado
                                                            }
                                                        >
                                                            {esActivo ? '⏸️' : '▶️'}
                                                        </button>

                                                    </div>
                                                </td>

                                                {/* Fecha de registro */}
                                                <td>
                                                    {usuario.fechaRegistro
                                                        ? new Date(
                                                            usuario.fechaRegistro
                                                        ).toLocaleDateString('es-CL', {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        })
                                                        : 'No disponible'}
                                                </td>

                                                {/* Acciones */}
                                                <td>
                                                    <div className="btn-group">

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() => {
                                                                handleEliminarUsuario(usuario);
                                                            }}
                                                            title="Eliminar usuario"
                                                            aria-label="Eliminar usuario"
                                                            disabled={
                                                                processing ||
                                                                esUsuarioActual ||
                                                                esAdmin
                                                            }
                                                        >
                                                            🗑️
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>
                                        );
                                    })
                                )}

                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

        </div>
    );
}
