import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/account.css';

const navigation = [
    {
        path: '/mi-cuenta',
        label: 'Mi perfil',
        icon: 'user'
    },
    {
        path: '/mis-pedidos',
        label: 'Mis pedidos',
        icon: 'package'
    },
    {
        path: '/historial-pagos',
        label: 'Historial de pagos',
        icon: 'wallet'
    },
    {
        path: '/configuracion',
        label: 'Configuración',
        icon: 'settings'
    }
];

export function AccountIcon({ name, size = 22 }) {
    const icons = {
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </>
        ),
        package: (
            <>
                <path d="m12 3 9 5v8l-9 5-9-5V8z" />
                <path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5" />
            </>
        ),
        wallet: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="3" />
                <path d="M21 10h-6a3 3 0 0 0 0 6h6" />
                <path d="M16 13h.01" />
            </>
        ),
        settings: (
            <>
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3" />
            </>
        ),
        logout: (
            <>
                <path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5" />
                <path d="m16 7 5 5-5 5M9 12h12" />
            </>
        ),
        cart: (
            <>
                <path d="M2 3h3l3 13h11l3-9H6" />
                <circle cx="9" cy="21" r="1" />
                <circle cx="18" cy="21" r="1" />
            </>
        ),
        shield: (
            <>
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
        bell: (
            <>
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
            </>
        ),
        arrow: (
            <path d="m9 18 6-6-6-6" />
        ),
        info: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v6M12 7h.01" />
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
            {icons[name] || icons.info}
        </svg>
    );
}

export function AccountPending({
    icon,
    title,
    description,
    actionLabel,
    actionPath
}) {
    return (
        <section className="lu-account-panel lu-account-pending">

            <div className="lu-account-pending-icon">
                <AccountIcon name={icon} size={42} />
            </div>

            <span className="lu-account-status">
                Próximamente
            </span>

            <h2>{title}</h2>

            <p>{description}</p>

            {actionLabel && actionPath && (
                <Link
                    to={actionPath}
                    className="lu-btn lu-btn-primary"
                >
                    {actionLabel}
                </Link>
            )}

        </section>
    );
}

export default function AccountLayout({
    title,
    subtitle,
    children
}) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const name = user?.nombre || 'Gamer';

    const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase() || 'G';

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    return (
        <main className="lu-page lu-account">
            <div className="lu-container">

                <div className="lu-account-heading">
                    <span className="lu-eyebrow">
                        TU ESPACIO GAMER
                    </span>

                    <h1>{title}</h1>

                    <p>{subtitle}</p>
                </div>

                {!user ? (
                    <section className="lu-account-panel">
                        <p>
                            Inicia sesión para acceder a tu cuenta.
                        </p>

                        <Link
                            to="/login"
                            className="lu-btn lu-btn-primary"
                        >
                            Iniciar sesión
                        </Link>
                    </section>
                ) : (
                    <div className="lu-account-layout">

                        <aside className="lu-account-sidebar">

                            <div className="lu-account-identity">

                                <div
                                    className="lu-profile-avatar"
                                    aria-hidden="true"
                                >
                                    {initials}
                                </div>

                                <div className="lu-account-identity-text">
                                    <strong>{name}</strong>
                                    <span>{user.email}</span>
                                </div>

                            </div>

                            <nav
                                className="lu-account-nav"
                                aria-label="Navegación de mi cuenta"
                            >
                                {navigation.map(item => (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        end
                                        className={({ isActive }) =>
                                            `lu-account-nav-link ${
                                                isActive ? 'active' : ''
                                            }`
                                        }
                                    >
                                        <AccountIcon name={item.icon} />

                                        <span>{item.label}</span>

                                        <AccountIcon
                                            name="arrow"
                                            size={16}
                                        />
                                    </NavLink>
                                ))}
                            </nav>

                            <div className="lu-account-sidebar-divider" />

                            <Link
                                to="/carrito"
                                className="lu-account-nav-link"
                            >
                                <AccountIcon name="cart" />

                                <span>Mi carrito</span>

                                <AccountIcon
                                    name="arrow"
                                    size={16}
                                />
                            </Link>

                            <button
                                type="button"
                                className="lu-account-nav-link lu-account-logout"
                                onClick={handleLogout}
                            >
                                <AccountIcon name="logout" />

                                <span>Cerrar sesión</span>
                            </button>

                        </aside>

                        <div className="lu-account-content">
                            {children}
                        </div>

                    </div>
                )}

            </div>
        </main>
    );
}