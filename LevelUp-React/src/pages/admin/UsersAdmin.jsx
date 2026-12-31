import React, {
    useState,
    useEffect,
    useCallback,
    useMemo
} from 'react';

import { useNavigate } from 'react-router-dom';
import { usuarioService } from '../../services/UsuarioService';
import { authService } from '../../services/AuthService';
import { useAuth } from '../../context/AuthContext';
import {
    normalizeRole,
    isAdminRole
} from '../../utils/roles';

import AdminLayout, {
    AdminIcon
} from '../../components/AdminLayout';

import '../../styles/admin-inventory.css';
import '../../styles/admin-users.css';

const normalizeStatus = status => {
    const value = String(status ?? '')
        .trim()
        .toLowerCase();

    if (['activo', 'activado', 'activa'].includes(value)) {
        return 'activo';
    }

    return value === 'inactive' ? 'inactivo' : value;
};

const isActiveStatus = status =>
    normalizeStatus(status) === 'activo';

const normalizeSearch = value =>
    String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase();

const calculatePercentage = (value, total) =>
    total > 0
        ? Math.round((value / total) * 100)
        : 0;

const formatDate = value => {
    if (!value) return 'No disponible';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'No disponible';
    }

    return date.toLocaleDateString('es-CL');
};

const getInitials = name =>
    String(name || 'Usuario')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase() || 'U';

const getRoleBadge = role => {
    const normalized = normalizeRole(role);

    const labels = {
        admin: 'Administrador',
        cliente: 'Cliente',
        moderador: 'Moderador'
    };

    const variant = labels[normalized]
        ? normalized
        : 'unknown';

    return (
        <span className={`lu-admin-user-role ${variant}`}>
            {labels[normalized] || 'Desconocido'}
        </span>
    );
};

const getStatusBadge = status => {
    const normalized = normalizeStatus(status);

    const labels = {
        activo: 'Activo',
        inactivo: 'Inactivo',
        bloqueado: 'Bloqueado'
    };

    const variant = labels[normalized]
        ? normalized
        : 'unknown';

    return (
        <span className={`lu-admin-user-status ${variant}`}>
            <span
                className="lu-admin-user-status-dot"
                aria-hidden="true"
            />

            {labels[normalized] || 'Desconocido'}
        </span>
    );
};

export default function UsersAdmin() {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const navigate = useNavigate();
    const { user } = useAuth();

    const currentUser = user || authService.getCurrentUser();

    // Load users

    const cargarUsuarios = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const usuariosData =
                await usuarioService.obtenerUsuarios();

            if (!Array.isArray(usuariosData)) {
                throw new Error(
                    'El servidor devolvió un formato de usuarios inválido.'
                );
            }

            setUsers(usuariosData);

            return true;

        } catch (err) {
            setError(
                err.message ||
                'No fue posible cargar los usuarios.'
            );

            setUsers([]);

            return false;

        } finally {
            setLoading(false);
        }
    }, []);

    // Access validation

    useEffect(() => {
        if (!authService.isAuthenticated()) {
            navigate('/admin/login', {
                replace: true
            });

            return;
        }

        if (!authService.isAdmin()) {
            navigate('/', {
                replace: true
            });

            return;
        }

        cargarUsuarios();

    }, [navigate, cargarUsuarios]);

    // Success notification

    useEffect(() => {
        if (!success) return;

        const timeout = setTimeout(() => {
            setSuccess('');
        }, 5000);

        return () => clearTimeout(timeout);

    }, [success]);

    // Real user statistics

    const stats = useMemo(() => {
        const total = users.length;

        const activos = users.filter(
            item => isActiveStatus(item.estado)
        ).length;

        const admins = users.filter(
            item => isAdminRole(item.rol)
        ).length;

        const usuarios = users.filter(
            item => normalizeRole(item.rol) === 'cliente'
        ).length;

        const adminsActivos = users.filter(
            item =>
                isAdminRole(item.rol) &&
                isActiveStatus(item.estado)
        ).length;

        return {
            total,
            activos,
            admins,
            usuarios,
            adminsActivos
        };

    }, [users]);

    // Search and filters

    const filteredUsers = useMemo(() => {
        const term = normalizeSearch(searchTerm);

        return users.filter(usuario => {
            const searchable = normalizeSearch([
                usuario.nombre,
                usuario.email,
                usuario.telefono
            ].join(' '));

            const matchesSearch =
                searchable.includes(term);

            const matchesRole =
                selectedRole === 'all' ||
                normalizeRole(usuario.rol) === selectedRole;

            const matchesStatus =
                selectedStatus === 'all' ||
                normalizeStatus(usuario.estado) ===
                    selectedStatus;

            return matchesSearch &&
                matchesRole &&
                matchesStatus;
        });

    }, [
        users,
        searchTerm,
        selectedRole,
        selectedStatus
    ]);

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedRole('all');
        setSelectedStatus('all');
    };

    const hasFilters =
        Boolean(searchTerm) ||
        selectedRole !== 'all' ||
        selectedStatus !== 'all';

    // Current session identity

    const isCurrentUser = usuario => {
        if (!currentUser) return false;

        const sameId =
            currentUser.id != null &&
            usuario.id != null &&
            String(currentUser.id) === String(usuario.id);

        const sameEmail =
            Boolean(currentUser.email && usuario.email) &&
            String(currentUser.email).trim().toLowerCase() ===
                String(usuario.email).trim().toLowerCase();

        return sameId || sameEmail;
    };

    // Shared mutation handler

    const executeMutation = async (
        operation,
        successMessage,
        fallbackError
    ) => {
        if (processing || loading || !currentUser) return;

        try {
            setProcessing(true);
            setError('');
            setSuccess('');

            await operation();

            const refreshed = await cargarUsuarios();

            if (refreshed) {
                setSuccess(successMessage);
            } else {
                setError(
                    'La operación fue aceptada por el servidor, ' +
                    'pero no se pudo actualizar la lista. ' +
                    'Recarga los usuarios antes de continuar.'
                );
            }

        } catch (err) {
            setError(err.message || fallbackError);

        } finally {
            setProcessing(false);
        }
    };

    // Delete user

    const handleEliminarUsuario = async usuario => {
        if (processing || loading || !currentUser) return;

        if (isCurrentUser(usuario)) {
            setError('No puedes eliminar tu propia cuenta.');
            return;
        }

        if (isAdminRole(usuario.rol)) {
            setError(
                'No está permitido eliminar administradores.'
            );

            return;
        }

        const confirmed = window.confirm(
            `¿Estás seguro de eliminar a ${
                usuario.nombre || usuario.email
            }?\n\nEsta acción no se puede deshacer.`
        );

        if (!confirmed) return;

        await executeMutation(
            () => usuarioService.eliminarUsuario(usuario.id),
            'Usuario eliminado correctamente.',
            'Error al eliminar usuario.'
        );
    };

    // Change user status

    const handleCambiarEstado = async usuario => {
        if (processing || loading || !currentUser) return;

        if (isCurrentUser(usuario)) {
            setError(
                'No puedes modificar el estado de tu propia cuenta.'
            );

            return;
        }

        const status = normalizeStatus(usuario.estado);

        if (status === 'bloqueado') {
            setError(
                'Los usuarios bloqueados requieren una revisión específica.'
            );

            return;
        }

        if (!['activo', 'inactivo'].includes(status)) {
            setError('El estado actual del usuario no es reconocido.');
            return;
        }

        if (
            isAdminRole(usuario.rol) &&
            isActiveStatus(usuario.estado) &&
            stats.adminsActivos <= 1
        ) {
            setError(
                'No puedes desactivar al último administrador activo.'
            );

            return;
        }

        const nuevoEstado = isActiveStatus(usuario.estado)
            ? 'INACTIVO'
            : 'ACTIVO';

        const confirmed = window.confirm(
            `¿Deseas cambiar el estado de ${
                usuario.nombre || usuario.email
            } a ${nuevoEstado}?`
        );

        if (!confirmed) return;

        await executeMutation(
            () => usuarioService.cambiarEstadoUsuario(
                usuario.id,
                nuevoEstado
            ),
            `Estado cambiado a ${nuevoEstado.toLowerCase()}.`,
            'Error al cambiar estado.'
        );
    };

    // Change user role

    const handleCambiarRol = async usuario => {
        if (processing || loading || !currentUser) return;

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
                    stats.adminsActivos <= 1
                )
            )
        ) {
            setError(
                'No puedes quitar los permisos al último administrador disponible.'
            );

            return;
        }

        const nuevoRol = isAdminRole(usuario.rol)
            ? 'cliente'
            : 'admin';

        const roleLabel = nuevoRol === 'admin'
            ? 'Administrador'
            : 'Cliente';

        const confirmed = window.confirm(
            `¿Deseas cambiar el rol de ${
                usuario.nombre || usuario.email
            } a ${roleLabel}?` +
            (
                nuevoRol === 'admin'
                    ? '\n\nEsta cuenta obtendrá permisos administrativos.'
                    : '\n\nEsta cuenta perderá sus permisos administrativos.'
            )
        );

        if (!confirmed) return;

        await executeMutation(
            () => usuarioService.cambiarRolUsuario(
                usuario.id,
                nuevoRol
            ),
            `Rol cambiado a ${roleLabel.toLowerCase()}.`,
            'Error al cambiar rol.'
        );
    };

    const indicators = [
        {
            label: 'Total usuarios',
            value: stats.total,
            icon: 'users',
            description: 'Cuentas registradas'
        },
        {
            label: 'Usuarios activos',
            value: stats.activos,
            icon: 'user',
            description: `${calculatePercentage(
                stats.activos,
                stats.total
            )}% del total`
        },
        {
            label: 'Administradores',
            value: stats.admins,
            icon: 'shield',
            description: `${stats.adminsActivos} activos`
        },
        {
            label: 'Clientes',
            value: stats.usuarios,
            icon: 'store',
            description: `${calculatePercentage(
                stats.usuarios,
                stats.total
            )}% del total`
        }
    ];

    return (
        <AdminLayout
            title="Gestión de usuarios"
            subtitle="Administra las cuentas, permisos y estados de los usuarios."
            actions={
                <button
                    type="button"
                    className="lu-btn lu-btn-outline"
                    onClick={cargarUsuarios}
                    disabled={loading || processing}
                >
                    {loading
                        ? 'Actualizando...'
                        : 'Actualizar usuarios'}
                </button>
            }
        >
            {/* Statistics */}

            <section
                className="lu-admin-inventory-stats"
                aria-label="Indicadores de usuarios"
            >
                {indicators.map(indicator => (
                    <article
                        key={indicator.label}
                        className="lu-admin-inventory-stat"
                    >
                        <div className="lu-admin-inventory-stat-top">

                            <span>{indicator.label}</span>

                            <div className="lu-admin-inventory-stat-icon">
                                <AdminIcon
                                    name={indicator.icon}
                                    size={21}
                                />
                            </div>

                        </div>

                        <strong>
                            {loading || error
                                ? '—'
                                : indicator.value}
                        </strong>

                        <small>
                            {loading || error
                                ? 'Datos no verificados'
                                : indicator.description}
                        </small>

                    </article>
                ))}
            </section>

            {/* Notifications */}

            {error && (
                <div
                    className="lu-admin-inventory-feedback error"
                    role="alert"
                >
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Cerrar mensaje de error"
                    >
                        ×
                    </button>
                </div>
            )}

            {success && (
                <div
                    className="lu-admin-inventory-feedback success"
                    role="status"
                >
                    <span>{success}</span>

                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                        aria-label="Cerrar mensaje"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Security notice */}

            <section className="lu-admin-users-notice">

                <AdminIcon name="shield" size={26} />

                <div>
                    <strong>Administración segura de cuentas</strong>

                    <p>
                        Tu propia cuenta y el último administrador
                        activo están protegidos contra cambios
                        que puedan provocar la pérdida de acceso.
                    </p>
                </div>

            </section>

            {/* Users directory */}

            <section className="lu-admin-panel lu-admin-users-list">

                <div className="lu-admin-inventory-panel-heading">

                    <div className="lu-admin-section-heading">
                        <h2>Directorio de usuarios</h2>

                        <p>
                            Consulta y administra las cuentas registradas.
                        </p>
                    </div>

                </div>

                <div className="lu-admin-inventory-toolbar">

                    <div className="lu-admin-inventory-search">

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m16 16 5 5" />
                        </svg>

                        <input
                            type="search"
                            className="lu-input"
                            placeholder="Buscar nombre, correo o teléfono..."
                            aria-label="Buscar usuarios"
                            value={searchTerm}
                            onChange={event =>
                                setSearchTerm(event.target.value)
                            }
                        />

                    </div>

                    <select
                        className="lu-input"
                        aria-label="Filtrar por rol"
                        value={selectedRole}
                        onChange={event =>
                            setSelectedRole(event.target.value)
                        }
                    >
                        <option value="all">Todos los roles</option>
                        <option value="cliente">Clientes</option>
                        <option value="admin">Administradores</option>
                        <option value="moderador">Moderadores</option>
                    </select>

                    <select
                        className="lu-input"
                        aria-label="Filtrar por estado"
                        value={selectedStatus}
                        onChange={event =>
                            setSelectedStatus(event.target.value)
                        }
                    >
                        <option value="all">Todos los estados</option>
                        <option value="activo">Activos</option>
                        <option value="inactivo">Inactivos</option>
                        <option value="bloqueado">Bloqueados</option>
                    </select>

                </div>

                {!loading && !error && (
                    <div
                        className="lu-admin-inventory-results"
                        aria-live="polite"
                    >
                        <span>
                            {filteredUsers.length} de {users.length} usuarios
                        </span>

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                )}

                {loading ? (
                    <div
                        className="lu-admin-inventory-empty"
                        role="status"
                    >
                        <AdminIcon name="users" size={44} />

                        <h3>Cargando usuarios...</h3>

                        <p>Consultando las cuentas registradas.</p>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="lu-admin-inventory-empty">

                        <AdminIcon name="users" size={44} />

                        <h3>
                            {error
                                ? 'No se pudo verificar el directorio'
                                : 'No encontramos usuarios'}
                        </h3>

                        <p>
                            {error
                                ? 'Actualiza la lista para volver a intentarlo.'
                                : hasFilters
                                    ? 'Prueba con otros términos o filtros.'
                                    : 'No hay cuentas registradas en la lista.'}
                        </p>

                        {(error || hasFilters) && (
                            <button
                                type="button"
                                className="lu-btn lu-btn-outline"
                                onClick={
                                    error
                                        ? cargarUsuarios
                                        : resetFilters
                                }
                                disabled={processing}
                            >
                                {error
                                    ? 'Reintentar'
                                    : 'Limpiar filtros'}
                            </button>
                        )}

                    </div>
                ) : (
                    <div
                        className="lu-admin-inventory-table-wrap lu-admin-users-table-wrap"
                        role="region"
                        aria-label="Tabla de usuarios"
                        tabIndex={0}
                        aria-busy={processing}
                    >
                        <table className="lu-admin-inventory-table lu-admin-users-table">

                            <thead>
                                <tr>
                                    <th scope="col">Usuario</th>
                                    <th scope="col">Contacto</th>
                                    <th scope="col">Rol</th>
                                    <th scope="col">Estado</th>
                                    <th scope="col">Registro</th>
                                    <th scope="col">Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map(usuario => {
                                    const esAdmin =
                                        isAdminRole(usuario.rol);

                                    const esActivo =
                                        isActiveStatus(usuario.estado);

                                    const esUsuarioActual =
                                        isCurrentUser(usuario);

                                    const esUltimoAdmin =
                                        esAdmin &&
                                        stats.admins <= 1;

                                    const esUltimoAdminActivo =
                                        esAdmin &&
                                        esActivo &&
                                        stats.adminsActivos <= 1;

                                    const status =
                                        normalizeStatus(usuario.estado);

                                    const estadoNoEditable =
                                        !['activo', 'inactivo']
                                            .includes(status);

                                    const disabled =
                                        processing ||
                                        loading ||
                                        !currentUser ||
                                        esUsuarioActual;

                                    const roleDisabled =
                                        disabled ||
                                        esUltimoAdmin ||
                                        esUltimoAdminActivo;

                                    const statusDisabled =
                                        disabled ||
                                        esUltimoAdminActivo ||
                                        estadoNoEditable;

                                    const deleteDisabled =
                                        disabled || esAdmin;

                                    const name =
                                        usuario.nombre ||
                                        usuario.email ||
                                        'Usuario';

                                    return (
                                        <tr key={usuario.id}>

                                            <td>
                                                <div className="lu-admin-users-identity">

                                                    <div
                                                        className="lu-admin-users-row-avatar"
                                                        aria-hidden="true"
                                                    >
                                                        {getInitials(usuario.nombre)}
                                                    </div>

                                                    <div className="lu-admin-users-identity-text">

                                                        <strong>
                                                            {usuario.nombre || 'Sin nombre'}
                                                        </strong>

                                                        <small>
                                                            ID #{usuario.id}
                                                        </small>

                                                        {esUsuarioActual && (
                                                            <span className="lu-admin-users-self">
                                                                Tu cuenta
                                                            </span>
                                                        )}

                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <div className="lu-admin-users-contact">

                                                    <strong>
                                                        {usuario.email || 'Sin correo'}
                                                    </strong>

                                                    <small>
                                                        {usuario.telefono || 'Sin teléfono'}
                                                    </small>

                                                    <small>
                                                        {usuario.direccion || 'Sin dirección'}
                                                    </small>

                                                </div>
                                            </td>

                                            <td>
                                                {getRoleBadge(usuario.rol)}
                                            </td>

                                            <td>
                                                {getStatusBadge(usuario.estado)}
                                            </td>

                                            <td className="lu-admin-users-date">
                                                {formatDate(usuario.fechaRegistro)}
                                            </td>

                                            <td>
                                                <div className="lu-admin-users-actions">

                                                    {esUsuarioActual ? (
                                                        <span className="lu-admin-users-protected">

                                                            <AdminIcon
                                                                name="shield"
                                                                size={16}
                                                            />

                                                            Cuenta protegida

                                                        </span>
                                                    ) : (
                                                        <>
                                                            <button
                                                                type="button"
                                                                className="lu-admin-inventory-action edit"
                                                                onClick={() =>
                                                                    handleCambiarRol(usuario)
                                                                }
                                                                disabled={roleDisabled}
                                                                aria-label={
                                                                    `${esAdmin
                                                                        ? 'Cambiar a cliente'
                                                                        : 'Cambiar a administrador'
                                                                    }: ${name}`
                                                                }
                                                            >
                                                                {esAdmin
                                                                    ? 'Hacer cliente'
                                                                    : 'Hacer admin'}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className={`lu-admin-inventory-action ${
                                                                    esActivo
                                                                        ? 'lu-admin-users-warning'
                                                                        : 'edit'
                                                                }`}
                                                                onClick={() =>
                                                                    handleCambiarEstado(usuario)
                                                                }
                                                                disabled={statusDisabled}
                                                                aria-label={
                                                                    `${esActivo
                                                                        ? 'Desactivar'
                                                                        : 'Activar'
                                                                    }: ${name}`
                                                                }
                                                            >
                                                                {esActivo
                                                                    ? 'Desactivar'
                                                                    : 'Activar'}
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className="lu-admin-inventory-action delete"
                                                                onClick={() =>
                                                                    handleEliminarUsuario(usuario)
                                                                }
                                                                disabled={deleteDisabled}
                                                                aria-label={`Eliminar ${name}`}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        </>
                                                    )}

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

            </section>

        </AdminLayout>
    );
}