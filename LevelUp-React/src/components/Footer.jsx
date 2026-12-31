
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

import '../styles/footer.css';

const contactEmail = 'info@levelupgamer.com';

function FooterIcon({ name, size = 24 }) {
    const paths = {
        gamepad: 'M6 7h12a4 4 0 0 1 4 4l1 5a3 3 0 0 1-5 2l-3-3H9l-3 3a3 3 0 0 1-5-2l1-5a4 4 0 0 1 4-4ZM7 9v6M4 12h6M16 11h.01M19 13h.01',
        headphones: 'M3 14v-3a9 9 0 0 1 18 0v3M3 13h4v7H3ZM17 13h4v7h-4Z',
        mail: 'M3 5h18v14H3ZM3 5l9 8 9-8',
        arrow: 'M4 12h16M14 6l6 6-6 6',
        up: 'M12 20V4M5 11l7-7 7 7',
        shield: 'M12 2l9 4v6c0 5-9 10-9 10S3 17 3 12V6ZM8 12l3 3 5-6'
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
            <path d={paths[name]} />
        </svg>
    );
}

export default function Footer() {
    const { user } = useAuth();
    const year = new Date().getFullYear();

    const scrollToTop = () => {
        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? 'auto' : 'smooth'
        });
    };

    return (
        <footer className="lu-footer">
            <div className="lu-container">

                {/* SUPPORT BANNER */}
                <div className="lu-footer-support">
                    <div className="lu-footer-support-content">
                        <span className="lu-footer-support-icon">
                            <FooterIcon name="headphones" size={32} />
                        </span>

                        <div>
                            <span className="lu-eyebrow">
                                Estamos contigo
                            </span>

                            <h2>¿Necesitas ayuda?</h2>

                            <p>
                                Estamos contigo en cada nivel.
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/contacto"
                        className="lu-btn lu-btn-primary"
                    >
                        Contáctanos
                        <FooterIcon name="arrow" size={19} />
                    </Link>
                </div>

                {/* MAIN CONTENT */}
                <div className="lu-footer-grid">

                    <div className="lu-footer-about">
                        <Link
                            to="/"
                            className="lu-footer-brand"
                            aria-label="LevelUp Gamer, inicio"
                        >
                            <span className="lu-footer-brand-icon">
                                <FooterIcon name="gamepad" size={32} />
                            </span>

                            <span className="lu-footer-brand-text">
                                LEVEL<span>UP</span>
                                <small>GAMER</small>
                            </span>
                        </Link>

                        <p>
                            Más que una tienda, un espacio para quienes
                            viven el gaming. Descubre tu próxima aventura
                            y lleva tu experiencia al siguiente nivel.
                        </p>

                        <span className="lu-footer-slogan">
                            <span />
                            NEVER STOP PLAYING
                        </span>
                    </div>

                    <nav
                        className="lu-footer-column"
                        aria-label="Explorar tienda"
                    >
                        <h3>Explora</h3>

                        <Link to="/">Inicio</Link>
                        <Link to="/productos">Catálogo</Link>
                        <Link to="/ofertas">Ofertas</Link>
                        <Link to="/contacto">Contacto</Link>
                    </nav>

                    <nav
                        className="lu-footer-column"
                        aria-label="Enlaces de cuenta"
                    >
                        <h3>Mi cuenta</h3>

                        {user ? (
                            <>
                                <Link to="/mi-cuenta">Mi perfil</Link>
                                <Link to="/mis-pedidos">Mis pedidos</Link>
                                <Link to="/historial-pagos">Historial de pagos</Link>
                                <Link to="/configuracion">Configuración</Link>
                            </>
                        ) : (
                            <>
                                <Link to="/login">Iniciar sesión</Link>
                                <Link to="/registro">Crear cuenta</Link>
                            </>
                        )}

                        <Link to="/carrito">Mi carrito</Link>
                    </nav>

                    <div className="lu-footer-column">
                        <h3>Contacto</h3>

                        <a
                            href={`mailto:${contactEmail}`}
                            className="lu-footer-email"
                        >
                            <FooterIcon name="mail" size={18} />
                            <span>{contactEmail}</span>
                        </a>

                        <Link to="/contacto">
                            Centro de ayuda
                        </Link>

                        <div className="lu-footer-social">
                            <span>Redes sociales</span>

                            <div className="lu-footer-social-names">
                                <span>Facebook</span>
                                <span>Instagram</span>
                                <span>Twitter</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* BOTTOM BAR */}
                <div className="lu-footer-bottom">
                    <p>
                        &copy; {year} LevelUp Gamer.
                        Todos los derechos reservados.
                    </p>

                    <span className="lu-footer-security">
                        <FooterIcon name="shield" size={18} />
                        Conexión segura mediante HTTPS en producción
                    </span>

                    <button
                        type="button"
                        className="lu-footer-top"
                        onClick={scrollToTop}
                        aria-label="Volver al inicio de la página"
                    >
                        <FooterIcon name="up" size={20} />
                        <span>Volver arriba</span>
                    </button>
                </div>

            </div>
        </footer>
    );
}
