// src/components/NavBar.jsx (CORREGIDO)
import { NavLink, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import '../utils/NavBar.logic.js';

export default function NavBar() {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const { user, logout, isAdmin } = useAuth();
    const { totalItems } = useCart(); // ✅ Eliminamos 'cart' ya que no se usa
    const navigate = useNavigate();

    // Ya no necesitas calcular manualmente, usa totalItems
    const cartItemCount = totalItems || 0;

    // ✅ Usa la lógica global para cambiar el estado del dropdown
    const toggleDropdown = () => {
        setDropdownOpen(window.NavBarLogic.toggleDropdown(dropdownOpen));
    };

    // ✅ Usa la lógica global para cerrar el dropdown
    const closeDropdown = () => {
        setDropdownOpen(window.NavBarLogic.closeDropdown());
    };

    // ✅ Maneja clics fuera del menú con la lógica global
    useEffect(() => {
        const handleClickOutside = (event) => {
            const shouldClose = window.NavBarLogic.handleClickOutside(dropdownRef, event);
            if (shouldClose) setDropdownOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Función para cerrar sesión
    const handleLogout = () => {
        logout();
        closeDropdown();
        navigate('/');
    };

    // Función para ir al pedido (solo si hay items en el carrito)
    const handleGoToPedido = () => {
        if (cartItemCount === 0) {
            alert('Tu carrito está vacío. Agrega productos antes de proceder al pedido.');
            navigate('/productos');
        } else {
            closeDropdown();
            navigate('/pedido');
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
            <div className="container-fluid">
                {/* Logo/Inicio */}
                <NavLink className="navbar-brand fw-bold d-flex align-items-center" to="/" onClick={closeDropdown}>
                    <span className="me-2">🎮</span>
                    Level-Up Gamer
                </NavLink>

                {/* Botón hamburguesa */}
                <button
                    className="navbar-toggler"
                    type="button"
                    onClick={toggleDropdown}
                    aria-expanded={dropdownOpen}
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* Contenido del navbar */}
                <div className={`collapse navbar-collapse ${dropdownOpen ? 'show' : ''}`} id="navbarNavDropdown">
                    {/* Menú principal - izquierda */}
                    <ul className="navbar-nav me-auto">
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive ? "nav-link active fw-bold" : "nav-link"
                                }
                                to="/"
                                onClick={closeDropdown}
                            >
                                🏠 Inicio
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive ? "nav-link active fw-bold" : "nav-link"
                                }
                                to="/productos"
                                onClick={closeDropdown}
                            >
                                🎯 Productos
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive ? "nav-link active fw-bold" : "nav-link"
                                }
                                to="/ofertas"
                                onClick={closeDropdown}
                            >
                                🔥 Ofertas
                            </NavLink>
                        </li>
                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive ? "nav-link active fw-bold" : "nav-link"
                                }
                                to="/contacto"
                                onClick={closeDropdown}
                            >
                                📞 Contacto
                            </NavLink>
                        </li>
                        
                        {/* NUEVO: Enlace directo a Pedido si hay items en el carrito */}
                        {cartItemCount > 0 && (
                            <li className="nav-item">
                                <button
                                    className="nav-link d-flex align-items-center text-warning fw-bold"
                                    onClick={handleGoToPedido}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    <span className="me-2">🚀</span>
                                    Proceder al Pedido
                                </button>
                            </li>
                        )}
                    </ul>

                    {/* Elementos del lado derecho */}
                    <ul className="navbar-nav align-items-center">
                        {/* Carrito de compras (siempre visible) */}
                        <li className="nav-item me-3">
                            <NavLink
                                className={({ isActive }) =>
                                    isActive ? "nav-link active position-relative" : "nav-link position-relative"
                                }
                                to="/carrito"
                                onClick={closeDropdown}
                            >
                                🛒 Carrito
                                {cartItemCount > 0 && (
                                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                        {cartItemCount}
                                        <span className="visually-hidden">items en el carrito</span>
                                    </span>
                                )}
                            </NavLink>
                        </li>

                        {/* Botón rápido para ir a Pedido (versión alternativa) */}
                        {cartItemCount > 0 && (
                            <li className="nav-item me-2">
                                <button
                                    className="btn btn-warning btn-sm fw-bold d-flex align-items-center"
                                    onClick={handleGoToPedido}
                                >
                                    <span className="me-1">🚀</span>
                                    Comprar Ahora
                                </button>
                            </li>
                        )}

                        {/* Dropdown de usuario */}
                        <li className="nav-item dropdown" ref={dropdownRef}>
                            <button
                                className="nav-link dropdown-toggle d-flex align-items-center btn btn-outline-light"
                                onClick={toggleDropdown}
                                style={{
                                    border: 'none',
                                    background: 'none',
                                    color: 'inherit',
                                    cursor: 'pointer',
                                    padding: '8px 16px',
                                    borderRadius: '20px'
                                }}
                                aria-expanded={dropdownOpen}
                            >
                                {user ? (
                                    <>
                                        <span className="me-2">👤</span>
                                        {user.name || user.email}
                                    </>
                                ) : (
                                    <>
                                        <span className="me-2">🔐</span>
                                        Mi Cuenta
                                    </>
                                )}
                            </button>
                            <ul className={`dropdown-menu dropdown-menu-end ${dropdownOpen ? 'show' : ''}`}>
                                {!user ? (
                                    // Usuario NO autenticado
                                    <>
                                        <li>
                                            <NavLink
                                                className={({ isActive }) =>
                                                    isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                }
                                                to="/login"
                                                onClick={closeDropdown}
                                            >
                                                <span className="me-2">🔐</span>
                                                Iniciar Sesión
                                            </NavLink>
                                        </li>
                                        <li>
                                            <NavLink
                                                className={({ isActive }) =>
                                                    isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                }
                                                to="/registro"
                                                onClick={closeDropdown}
                                            >
                                                <span className="me-2">📝</span>
                                                Registrarse
                                            </NavLink>
                                        </li>
                                    </>
                                ) : (
                                    // Usuario SÍ autenticado
                                    <>
                                        <li>
                                            <div className="dropdown-header text-primary">
                                                👋 ¡Hola, {user.name || 'Gamer'}!
                                            </div>
                                        </li>
                                        <li>
                                            <NavLink
                                                className={({ isActive }) =>
                                                    isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                }
                                                to="/mi-cuenta"
                                                onClick={closeDropdown}
                                            >
                                                <span className="me-2">👤</span>
                                                Mi Perfil
                                            </NavLink>
                                        </li>
                                        
                                        {/* NUEVO: Enlace a Mis Pedidos */}
                                        <li>
                                            <NavLink
                                                className={({ isActive }) =>
                                                    isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                }
                                                to="/mis-pedidos"
                                                onClick={closeDropdown}
                                            >
                                                <span className="me-2">📦</span>
                                                Mis Pedidos
                                            </NavLink>
                                        </li>
                                        
                                        {/* NUEVO: Enlace a Historial de Pagos */}
                                        <li>
                                            <NavLink
                                                className={({ isActive }) =>
                                                    isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                }
                                                to="/historial-pagos"
                                                onClick={closeDropdown}
                                            >
                                                <span className="me-2">💰</span>
                                                Historial de Pagos
                                            </NavLink>
                                        </li>
                                        
                                        <li>
                                            <NavLink
                                                className={({ isActive }) =>
                                                    isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                }
                                                to="/configuracion"
                                                onClick={closeDropdown}
                                            >
                                                <span className="me-2">⚙️</span>
                                                Configuración
                                            </NavLink>
                                        </li>
                                        
                                        {/* Separador */}
                                        <li><hr className="dropdown-divider" /></li>

                                        {/* Sección rápida de compras (si hay items en carrito) */}
                                        {cartItemCount > 0 && (
                                            <>
                                                <li>
                                                    <div className="dropdown-header text-warning fw-bold">
                                                        ⚡ Acciones Rápidas
                                                    </div>
                                                </li>
                                                <li>
                                                    <button
                                                        className="dropdown-item d-flex align-items-center text-warning"
                                                        onClick={handleGoToPedido}
                                                    >
                                                        <span className="me-2">🚀</span>
                                                        Proceder al Pedido
                                                    </button>
                                                </li>
                                                <li>
                                                    <NavLink
                                                        className={({ isActive }) =>
                                                            isActive ? "dropdown-item d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                        }
                                                        to="/carrito"
                                                        onClick={closeDropdown}
                                                    >
                                                        <span className="me-2">🛒</span>
                                                        Ver Carrito ({cartItemCount})
                                                    </NavLink>
                                                </li>
                                                <li><hr className="dropdown-divider" /></li>
                                            </>
                                        )}

                                        {/* Opciones de Administrador (solo si es admin) */}
                                        {isAdmin() && (
                                            <>
                                                <li>
                                                    <div className="dropdown-header text-success fw-bold">
                                                        🔧 Panel Administrativo
                                                    </div>
                                                </li>
                                                <li>
                                                    <NavLink
                                                        className={({ isActive }) =>
                                                            isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                        }
                                                        to="/admin/dashboard"
                                                        onClick={closeDropdown}
                                                        style={{ color: '#28a745' }}
                                                    >
                                                        <span className="me-2">📊</span>
                                                        Dashboard
                                                    </NavLink>
                                                </li>
                                                <li>
                                                    <NavLink
                                                        className={({ isActive }) =>
                                                            isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                        }
                                                        to="/admin/productos"
                                                        onClick={closeDropdown}
                                                    >
                                                        <span className="me-2">📦</span>
                                                        Gestionar Productos
                                                    </NavLink>
                                                </li>
                                                <li>
                                                    <NavLink
                                                        className={({ isActive }) =>
                                                            isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                        }
                                                        to="/admin/usuarios"
                                                        onClick={closeDropdown}
                                                    >
                                                        <span className="me-2">👥</span>
                                                        Gestionar Usuarios
                                                    </NavLink>
                                                </li>
                                                
                                                {/* NUEVO: Administración de Pedidos */}
                                                <li>
                                                    <NavLink
                                                        className={({ isActive }) =>
                                                            isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                        }
                                                        to="/admin/pedidos"
                                                        onClick={closeDropdown}
                                                    >
                                                        <span className="me-2">📋</span>
                                                        Gestionar Pedidos
                                                    </NavLink>
                                                </li>
                                                
                                                {/* NUEVO: Administración de Pagos */}
                                                <li>
                                                    <NavLink
                                                        className={({ isActive }) =>
                                                            isActive ? "dropdown-item active d-flex align-items-center" : "dropdown-item d-flex align-items-center"
                                                        }
                                                        to="/admin/pagos"
                                                        onClick={closeDropdown}
                                                    >
                                                        <span className="me-2">💳</span>
                                                        Gestionar Pagos
                                                    </NavLink>
                                                </li>
                                                
                                                <li><hr className="dropdown-divider" /></li>
                                            </>
                                        )}

                                        {/* Cerrar sesión */}
                                        <li>
                                            <button
                                                className="dropdown-item d-flex align-items-center text-danger"
                                                onClick={handleLogout}
                                            >
                                                <span className="me-2">🚪</span>
                                                Cerrar Sesión
                                            </button>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}