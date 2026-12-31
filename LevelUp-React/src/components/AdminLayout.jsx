import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/admin-panel.css';

const navigation = [
    {
        path: '/admin/dashboard',
        label: 'Dashboard',
        icon: 'dashboard'
    },
    {
        path: '/admin/productos',
        label: 'Productos',
        icon: 'package'
    },
    {
        path: '/admin/usuarios',
        label: 'Usuarios',
        icon: 'users'
    },
    {
        path: '/admin/pedidos',
        label: 'Pedidos',
        icon: 'orders'
    },
    {
        path: '/admin/pagos',
        label: 'Pagos',
        icon: 'wallet'
    }
];

export function AdminIcon({ name, size = 22 }) {
    const icons = {
        dashboard: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
        ),
        package: (
            <>
                <path d="m12 3 9 5v8l-9 5-9-5V8z" />
                <path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5" />
            </>
        ),
        users: (
            <>
                <circle cx="9" cy="7" r="4" />
                <path d="M2 21v-3a7 7 0 0 1 14 0v3" />
                <path d="M17 3a4 4 0 0 1 0 8M22 21v-3a6 6 0 0 0-4-5" />
            </>
        ),
        orders: (
            <>
                <rect x="4" y="4" width="16" height="18" rx="2" />
                <rect x="8" y="2" width="8" height="4" rx="1" />
                <path d="M8 11h8M8 15h8M8 19h5" />
            </>
        ),
        wallet: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="3" />
                <path d="M21 10h-6a3 3 0 0 0 0 6h6M16 13h.01" />
            </>
        ),
        shield: (
            <>
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
        store: (
            <>
                <path d="M3 9l2-6h14l2 6M3 9v3a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9z" />
                <path d="M5 15v6h14v-6M9 21v-5h6v5" />
            </>
        ),
        logout: (
            <>
                <path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5" />
                <path d="m16 7 5 5-5 5M9 12h12" />
            </>
        ),
        arrow: (
            <path d="m9 18 6-6-6-6" />
        ),
        chart: (
            <>
                <path d="M3 3v18h18M7 17v-5M12 17V8M17 17V4" />
            </>
        ),
        mail: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 6 9 7 9-7" />
            </>
        ),
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </>
        )
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {icons[name] || icons.dashboard}
        </svg>
    );
}

export default function AdminLayout({
    title,
    subtitle,
    actions,
    children
}) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const name = user?.nombre || 'Administrador';

    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase() || 'A';

    const handleLogout = async () => {
        await logout();

        navigate('/admin/login', {
            replace: true
        });
    };

    return (
        <main className="lu-page lu-admin">
            <div className="lu-container">

                <div className="lu-admin-layout">

                    <aside className="lu-admin-sidebar">

                        <div className="lu-admin-brand">

                            <div className="lu-admin-brand-icon">
                                <AdminIcon name="shield" size={26} />
                            </div>

                            <div>
                                <strong>
                                    LEVEL<span>UP</span>
                                </strong>

                                <small>ADMINISTRACIÓN</small>
                            </div>

                        </div>

                        <div className="lu-admin-divider" />

                        <span className="lu-admin-nav-title">
                            GESTIÓN
                        </span>

                        <nav
                            className="lu-admin-navigation"
                            aria-label="Navegación administrativa"
                        >
                            {navigation.map(item => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end
                                    className={({ isActive }) =>
                                        `lu-admin-nav-link ${
                                            isActive ? 'active' : ''
                                        }`
                                    }
                                >
                                    <AdminIcon name={item.icon} />

                                    <span>{item.label}</span>

                                    <AdminIcon
                                        name="arrow"
                                        size={15}
                                    />
                                </NavLink>
                            ))}
                        </nav>

                        <div className="lu-admin-divider" />

                        <span className="lu-admin-nav-title">
                            CUENTA
                        </span>

                        <Link
                            to="/mi-cuenta"
                            className="lu-admin-nav-link"
                        >
                            <AdminIcon name="user" />
                            <span>Mi perfil</span>
                        </Link>

                        <Link
                            to="/"
                            className="lu-admin-nav-link"
                        >
                            <AdminIcon name="store" />
                            <span>Ver tienda</span>
                        </Link>

                        <button
                            type="button"
                            className="lu-admin-nav-link lu-admin-logout"
                            onClick={handleLogout}
                        >
                            <AdminIcon name="logout" />
                            <span>Cerrar sesión</span>
                        </button>

                        <div className="lu-admin-divider" />

                        <div className="lu-admin-identity">

                            <div
                                className="lu-admin-avatar"
                                aria-hidden="true"
                            >
                                {initials}
                            </div>

                            <div className="lu-admin-identity-text">
                                <strong>{name}</strong>
                                <small>Administrador</small>
                            </div>

                        </div>

                    </aside>

                    <div className="lu-admin-content">

                        <div className="lu-admin-heading">

                            <div>
                                <span className="lu-eyebrow">
                                    CENTRO DE CONTROL
                                </span>

                                <h1>{title}</h1>

                                <p>{subtitle}</p>
                            </div>

                            {actions && (
                                <div className="lu-admin-heading-actions">
                                    {actions}
                                </div>
                            )}

                        </div>

                        {children}

                    </div>

                </div>
            </div>
        </main>
    );
}