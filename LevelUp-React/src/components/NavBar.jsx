
import { useState, useEffect, useRef } from 'react';
import {
    NavLink,
    Link,
    useNavigate,
    useLocation
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

import '../styles/navbar.css';

const iconPaths = {
    gamepad: 'M6 7h12a4 4 0 0 1 4 4l1 5a3 3 0 0 1-5 2l-3-3H9l-3 3a3 3 0 0 1-5-2l1-5a4 4 0 0 1 4-4ZM7 9v6M4 12h6M16 11h.01M19 13h.01',
    home: 'M3 10l9-7 9 7v10H3ZM9 20v-7h6v7',
    catalog: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
    tag: 'M3 3h8l10 10-8 8L3 11ZM7.5 7.5h.01',
    cart: 'M2 3h3l3 12h11l3-9H6M9 21h.01M18 21h.01',
    user: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
    contact: 'M3 5h18v14H3ZM3 5l9 8 9-8',
    menu: 'M3 6h18M3 12h18M3 18h18',
    close: 'M6 6l12 12M18 6L6 18',
    chevron: 'M6 9l6 6 6-6',
    package: 'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10',
    payment: 'M3 5h18v14H3ZM3 10h18M7 15h3',
    settings: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
    shield: 'M12 2l9 4v6c0 5-9 10-9 10S3 17 3 12V6ZM8 12l3 3 5-6',
    logout: 'M10 3H3v18h7M9 12h12M17 8l4 4-4 4',
    login: 'M14 3h7v18h-7M3 12h12M11 8l4 4-4 4',
    arrow: 'M4 12h16M14 6l6 6-6 6',
    users: 'M15 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21v-3a8 8 0 0 1 16 0v3M19 4a4 4 0 0 1 0 8M21 21v-3'
};

function Icon({ name, size = 21 }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d={iconPaths[name]} />
        </svg>
    );
}

const mainLinks = [
    { to: '/', label: 'Inicio', icon: 'home' },
    { to: '/productos', label: 'Catálogo', icon: 'catalog' },
    { to: '/ofertas', label: 'Ofertas', icon: 'tag' },
    { to: '/contacto', label: 'Contacto', icon: 'contact' }
];

const accountLinks = [
    { to: '/mi-cuenta', label: 'Mi perfil', icon: 'user' },
    { to: '/mis-pedidos', label: 'Mis pedidos', icon: 'package' },
    { to: '/historial-pagos', label: 'Historial de pagos', icon: 'payment' },
    { to: '/configuracion', label: 'Configuración', icon: 'settings' }
];

const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: 'catalog' },
    { to: '/admin/productos', label: 'Gestionar productos', icon: 'package' },
    { to: '/admin/usuarios', label: 'Gestionar usuarios', icon: 'users' },
    { to: '/admin/pedidos', label: 'Gestionar pedidos', icon: 'package' },
    { to: '/admin/pagos', label: 'Gestionar pagos', icon: 'payment' }
];

export default function NavBar() {
    const [accountOpen, setAccountOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const accountRef = useRef(null);
    const accountButtonRef = useRef(null);
    const mobileRef = useRef(null);
    const mobileButtonRef = useRef(null);

    const { user, logout, isAdmin } = useAuth();
    const { totalItems } = useCart();

    const navigate = useNavigate();
    const location = useLocation();

    const cartItemCount = Number(totalItems) || 0;
    const admin = Boolean(user && isAdmin());

    const userName = user?.nombre ||
        user?.name ||
        user?.email ||
        'Mi cuenta';

    const closeMenus = () => {
        setAccountOpen(false);
        setMobileOpen(false);
    };

    useEffect(() => {
        setAccountOpen(false);
        setMobileOpen(false);
    }, [location.pathname, location.search]);

    useEffect(() => {
        const handleOutside = event => {
            if (
                accountRef.current &&
                !accountRef.current.contains(event.target)
            ) {
                setAccountOpen(false);
            }

            if (
                mobileRef.current &&
                !mobileRef.current.contains(event.target) &&
                !mobileButtonRef.current?.contains(event.target)
            ) {
                setMobileOpen(false);
            }
        };

        document.addEventListener('pointerdown', handleOutside);

        return () => {
            document.removeEventListener('pointerdown', handleOutside);
        };
    }, []);

    useEffect(() => {
        const handleEscape = event => {
            if (event.key !== 'Escape') return;

            if (accountOpen) {
                setAccountOpen(false);
                accountButtonRef.current?.focus();
            }

            if (mobileOpen) {
                setMobileOpen(false);
                mobileButtonRef.current?.focus();
            }
        };

        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [accountOpen, mobileOpen]);

    const handleLogout = () => {
        logout();
        closeMenus();
        navigate('/', { replace: true });
    };

    const handleGoToPedido = () => {
        closeMenus();

        if (cartItemCount <= 0) {
            alert('Tu carrito está vacío. Agrega productos antes de proceder al pedido.');
            navigate('/productos');
            return;
        }

        navigate('/pedido');
    };

    const renderLink = (item, className) => (
        <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
                `${className}${isActive ? ' is-active' : ''}`
            }
            onClick={closeMenus}
        >
            <Icon name={item.icon} />
            <span>{item.label}</span>
        </NavLink>
    );

    const renderAccountLinks = () => (
        <>
            {!user ? (
                <>
                    {renderLink({
                        to: '/login',
                        label: 'Iniciar sesión',
                        icon: 'login'
                    }, 'lu-menu-link')}

                    {renderLink({
                        to: '/registro',
                        label: 'Crear cuenta',
                        icon: 'user'
                    }, 'lu-menu-link')}
                </>
            ) : (
                <>
                    <div className="lu-menu-heading">
                        <strong>{userName}</strong>
                        <small>{admin ? 'Administrador' : 'Comunidad LevelUp'}</small>
                    </div>

                    {accountLinks.map(item =>
                        renderLink(item, 'lu-menu-link')
                    )}

                    {cartItemCount > 0 && (
                        <button
                            type="button"
                            className="lu-menu-link lu-menu-purchase"
                            onClick={handleGoToPedido}
                        >
                            <Icon name="cart" />
                            Proceder al pedido
                        </button>
                    )}

                    {admin && (
                        <div className="lu-admin-menu">
                            <div className="lu-menu-label">
                                <Icon name="shield" size={16} />
                                Administración
                            </div>

                            {adminLinks.map(item =>
                                renderLink(item, 'lu-menu-link')
                            )}
                        </div>
                    )}

                    <button
                        type="button"
                        className="lu-menu-link lu-menu-logout"
                        onClick={handleLogout}
                    >
                        <Icon name="logout" />
                        Cerrar sesión
                    </button>
                </>
            )}
        </>
    );

    return (
        <>
            <div className="lu-navbar">
                <div className="lu-container lu-navbar-inner">

                    <Link
                        to="/"
                        className="lu-brand"
                        onClick={closeMenus}
                        aria-label="LevelUp Gamer, inicio"
                    >
                        <span className="lu-brand-icon">
                            <Icon name="gamepad" size={29} />
                        </span>

                        <span className="lu-brand-text">
                            LEVEL<span>UP</span>
                            <small>GAMER</small>
                        </span>
                    </Link>

                    <nav
                        className="lu-desktop-links"
                        aria-label="Navegación principal"
                    >
                        {mainLinks.map(item =>
                            renderLink(item, 'lu-nav-link')
                        )}
                    </nav>

                    <div className="lu-navbar-actions">

                        {cartItemCount > 0 && (
                            <button
                                type="button"
                                className="lu-btn lu-btn-primary lu-checkout-button"
                                onClick={handleGoToPedido}
                            >
                                Comprar
                                <Icon name="arrow" size={17} />
                            </button>
                        )}

                        <NavLink
                            to="/carrito"
                            className={({ isActive }) =>
                                `lu-nav-icon${isActive ? ' is-active' : ''}`
                            }
                            aria-label={`Carrito, ${cartItemCount} productos`}
                            onClick={closeMenus}
                        >
                            <Icon name="cart" size={24} />

                            {cartItemCount > 0 && (
                                <span className="lu-cart-count">
                                    {cartItemCount > 99 ? '99+' : cartItemCount}
                                </span>
                            )}
                        </NavLink>

                        <div
                            className="lu-navbar-account"
                            ref={accountRef}
                        >
                            <button
                                ref={accountButtonRef}
                                type="button"
                                className="lu-account-button"
                                aria-expanded={accountOpen}
                                aria-controls="lu-account-menu"
                                onClick={() => {
                                    setAccountOpen(open => !open);
                                    setMobileOpen(false);
                                }}
                            >
                                <span className="lu-navbar-avatar">
                                    <Icon name="user" size={20} />
                                </span>

                                <span className="lu-account-name">
                                    {userName}
                                </span>

                                <Icon name="chevron" size={15} />
                            </button>

                            <div
                                id="lu-account-menu"
                                className="lu-account-menu"
                                hidden={!accountOpen}
                            >
                                {renderAccountLinks()}
                            </div>
                        </div>

                        <button
                            ref={mobileButtonRef}
                            type="button"
                            className="lu-mobile-toggle"
                            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
                            aria-expanded={mobileOpen}
                            aria-controls="lu-mobile-menu"
                            onClick={() => {
                                setMobileOpen(open => !open);
                                setAccountOpen(false);
                            }}
                        >
                            <Icon
                                name={mobileOpen ? 'close' : 'menu'}
                                size={25}
                            />
                        </button>
                    </div>
                </div>

                <nav
                    ref={mobileRef}
                    id="lu-mobile-menu"
                    className="lu-mobile-menu"
                    aria-label="Menú móvil"
                    hidden={!mobileOpen}
                >
                    {mainLinks.map(item =>
                        renderLink(item, 'lu-menu-link')
                    )}

                    <div className="lu-menu-separator" />

                    {renderAccountLinks()}
                </nav>
            </div>

            <nav
                className="lu-bottom-nav"
                aria-label="Navegación inferior móvil"
            >
                {mainLinks.slice(0, 3).map(item =>
                    renderLink(item, 'lu-bottom-link')
                )}

                <NavLink
                    to="/carrito"
                    className={({ isActive }) =>
                        `lu-bottom-link${isActive ? ' is-active' : ''}`
                    }
                    onClick={closeMenus}
                >
                    <span className="lu-bottom-cart">
                        <Icon name="cart" />

                        {cartItemCount > 0 && (
                            <span className="lu-cart-count">
                                {cartItemCount > 99 ? '99+' : cartItemCount}
                            </span>
                        )}
                    </span>
                    <span>Carrito</span>
                </NavLink>

                {renderLink({
                    to: user ? '/mi-cuenta' : '/login',
                    label: 'Perfil',
                    icon: 'user'
                }, 'lu-bottom-link')}
            </nav>
        </>
    );
}
