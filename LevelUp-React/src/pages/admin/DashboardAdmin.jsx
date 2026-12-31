import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { normalizeRole } from '../../utils/roles';
import AdminLayout, {
    AdminIcon
} from '../../components/AdminLayout';

const modules = [
    {
        title: 'Productos',
        description: 'Administra el catálogo, precios y stock.',
        icon: 'package',
        route: '/admin/productos'
    },
    {
        title: 'Usuarios',
        description: 'Gestiona cuentas, roles y estados.',
        icon: 'users',
        route: '/admin/usuarios'
    },
    {
        title: 'Pedidos',
        description: 'Consulta y administra las compras.',
        icon: 'orders',
        route: '/admin/pedidos',
        pending: true
    },
    {
        title: 'Pagos',
        description: 'Gestiona las transacciones de la tienda.',
        icon: 'wallet',
        route: '/admin/pagos',
        pending: true
    },
    {
        title: 'Mensajes de contacto',
        description: 'Gestiona las consultas de los clientes.',
        icon: 'mail',
        pending: true
    },
    {
        title: 'Estadísticas',
        description: 'Consulta reportes y métricas del negocio.',
        icon: 'chart',
        pending: true
    },
    {
        title: 'Mi perfil',
        description: 'Consulta y administra tus datos personales.',
        icon: 'user',
        route: '/mi-cuenta'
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
    const { user: currentUser } = useAuth();

    if (!currentUser) {
        return (
            <main className="lu-page">
                <div className="lu-container py-5">
                    <p role="status">
                        Cargando información del usuario...
                    </p>
                </div>
            </main>
        );
    }

    const firstName =
        currentUser.nombre?.trim().split(/\s+/)[0] ||
        'Administrador';

    const estado = String(currentUser.estado ?? '')
        .trim()
        .toLowerCase();

    const esActivo = ['activo', 'activado', 'activa']
        .includes(estado);

    return (
        <AdminLayout
            title="Panel administrativo"
            subtitle="Gestiona LevelUp Gamer desde un solo lugar."
        >
            <section className="lu-admin-welcome">

                <div>
                    <span className="lu-eyebrow">
                        LEVELUP MANAGEMENT
                    </span>

                    <h2>Bienvenido, {firstName}</h2>

                    <p>
                        Accede a los módulos de gestión
                        de tu tienda.
                    </p>
                </div>

                <div className="lu-admin-welcome-icon">
                    <AdminIcon name="shield" size={44} />
                </div>

            </section>

            <section className="lu-admin-modules-section">

                <div className="lu-admin-section-heading">
                    <h2>Módulos administrativos</h2>

                    <p>
                        Herramientas disponibles y próximas integraciones.
                    </p>
                </div>

                <div className="lu-admin-modules">

                    {modules.map(module => (
                        <article
                            className="lu-admin-module"
                            key={module.title}
                        >
                            <div className="lu-admin-module-top">

                                <div className="lu-admin-module-icon">
                                    <AdminIcon
                                        name={module.icon}
                                        size={26}
                                    />
                                </div>

                                <span
                                    className={`lu-admin-status ${
                                        module.pending
                                            ? 'pending'
                                            : 'available'
                                    }`}
                                >
                                    {module.pending
                                        ? 'Próximamente'
                                        : 'Disponible'}
                                </span>

                            </div>

                            <h3>{module.title}</h3>

                            <p>{module.description}</p>

                            {module.route ? (
                                <Link
                                    to={module.route}
                                    className={
                                        module.pending
                                            ? 'lu-btn lu-btn-outline'
                                            : 'lu-btn lu-btn-primary'
                                    }
                                >
                                    {module.pending
                                        ? 'Ver módulo'
                                        : 'Acceder'}

                                    <AdminIcon
                                        name="arrow"
                                        size={16}
                                    />
                                </Link>
                            ) : (
                                <span className="lu-admin-module-unavailable">
                                    Integración pendiente
                                </span>
                            )}

                        </article>
                    ))}

                </div>

            </section>

            <section className="lu-admin-panel">

                <div className="lu-admin-section-heading">
                    <h2>Información de la sesión</h2>

                    <p>
                        Datos asociados a tu cuenta administrativa.
                    </p>
                </div>

                <dl className="lu-admin-details">

                    <div>
                        <dt>Usuario</dt>
                        <dd>
                            {currentUser.nombre || 'No disponible'}
                        </dd>
                    </div>

                    <div>
                        <dt>Correo electrónico</dt>
                        <dd>
                            {currentUser.email || 'No disponible'}
                        </dd>
                    </div>

                    <div>
                        <dt>Rol</dt>
                        <dd>
                            {normalizeRole(currentUser.rol) === 'admin'
                                ? 'Administrador'
                                : normalizeRole(currentUser.rol)}
                        </dd>
                    </div>

                    <div>
                        <dt>Estado</dt>

                        <dd>
                            <span
                                className={`lu-admin-status ${
                                    esActivo
                                        ? 'available'
                                        : 'pending'
                                }`}
                            >
                                {esActivo
                                    ? 'Activo'
                                    : estado || 'No disponible'}
                            </span>
                        </dd>
                    </div>

                    <div>
                        <dt>Fecha de registro</dt>
                        <dd>
                            {formatDate(currentUser.fechaRegistro)}
                        </dd>
                    </div>

                    <div>
                        <dt>Último acceso</dt>
                        <dd>
                            {formatDate(
                                currentUser.ultimoAcceso,
                                true
                            )}
                        </dd>
                    </div>

                </dl>

            </section>

        </AdminLayout>
    );
}