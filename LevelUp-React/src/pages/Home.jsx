// LU_PRODUCT_IMAGES_V1

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProductos } from '../context/ProductosContext';

import cyberpunk from '../assets/gaming/cyberpunk.jpg';
import playstation from '../assets/gaming/consola_ps5.jpg';
import xbox from '../assets/gaming/consola_xbox.jpg';
import nintendo from '../assets/gaming/consola_switch.jpg';
import pc from '../assets/gaming/pc_gamer.jpg';
import mobile from '../assets/gaming/celular_gamer.jpg';
import vr from '../assets/gaming/lentes_vr.jpg';

import ProductImage from '../components/ProductImage';
import '../styles/home.css';

const platforms = [
    { name: 'PlayStation', image: playstation },
    { name: 'Xbox', image: xbox },
    { name: 'Nintendo', image: nintendo },
    { name: 'PC Gamer', image: pc },
    { name: 'Mobile Gaming', image: mobile },
    { name: 'Realidad Virtual', image: vr }
];

const formatPrice = (price) =>
    new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(price);

export default function Home() {
    const { user } = useAuth();
    const { productos, loading, error } = useProductos();

    const firstName = String(
        user?.nombre || user?.name || 'Gamer'
    ).trim().split(/\s+/)[0] || 'Gamer';

    const featuredProducts = Array.isArray(productos)
        ? productos.filter(product => Number(product.stock) > 0).slice(0, 8)
        : [];

    return (
        <main className="lu-page lu-home">
            <div className="lu-container">

                {/* BIENVENIDA */}
                <section className="lu-home-welcome">
                    <div>
                        <span className="lu-eyebrow">
                            Bienvenido a LevelUp
                        </span>

                        <h2>¡Hola, {firstName}!</h2>

                        <p>
                            Tu próxima aventura comienza aquí.
                        </p>
                    </div>

                    <Link
                        to={user ? '/mi-cuenta' : '/login'}
                        className="lu-home-profile"
                        aria-label={user ? 'Mi perfil' : 'Iniciar sesión'}
                    >
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                        </svg>
                    </Link>
                </section>

                {/* HERO */}
                <section
                    className="lu-home-hero"
                    style={{
                        '--hero-image': `url("${cyberpunk}")`
                    }}
                >
                    <div className="lu-hero-content">
                        <span className="lu-hero-tag">
                            <span className="lu-status-dot" />
                            NEXT LEVEL GAMING
                        </span>

                        <h1>
                            El gaming
                            <br />
                            se vive <span>aquí.</span>
                        </h1>

                        <p>
                            Descubre videojuegos, consolas y
                            equipamiento para llevar tu experiencia
                            al siguiente nivel.
                        </p>

                        <div className="lu-hero-actions">
                            <Link
                                to="/productos"
                                className="lu-btn lu-btn-primary"
                            >
                                Explorar catálogo
                                <span aria-hidden="true">→</span>
                            </Link>

                            <Link
                                to="/ofertas"
                                className="lu-btn lu-btn-outline"
                            >
                                Ver ofertas
                            </Link>
                        </div>
                    </div>

                    <div className="lu-hero-caption">
                        <span>UNIVERSO GAMER</span>
                        <strong>Cyberpunk 2077</strong>
                    </div>
                </section>

                {/* PLATAFORMAS */}
                <section className="lu-section">
                    <div className="lu-home-section-header">
                        <div>
                            <span className="lu-eyebrow">
                                Encuentra tu estilo
                            </span>

                            <h2 className="lu-section-title">
                                Explora por plataforma
                            </h2>
                        </div>

                        <Link
                            to="/productos"
                            className="lu-home-link"
                        >
                            Ver catálogo →
                        </Link>
                    </div>

                    <div className="lu-platform-grid">
                        {platforms.map(platform => (
                            <Link
                                key={platform.name}
                                to="/productos"
                                className="lu-platform-card"
                            >
                                <img
                                    src={platform.image}
                                    alt=""
                                    loading="lazy"
                                />

                                <div className="lu-platform-overlay">
                                    <h3>{platform.name}</h3>
                                    <span aria-hidden="true">↗</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* PRODUCTOS REALES */}
                <section className="lu-section lu-featured-section">
                    <div className="lu-home-section-header">
                        <div>
                            <span className="lu-eyebrow">
                                Descubre más
                            </span>

                            <h2 className="lu-section-title">
                                Productos disponibles
                            </h2>
                        </div>

                        <Link
                            to="/productos"
                            className="lu-home-link"
                        >
                            Ver todos →
                        </Link>
                    </div>

                    {loading ? (
                        <div
                            className="lu-grid lu-grid-4"
                            role="status"
                            aria-label="Cargando productos"
                        >
                            {[1, 2, 3, 4].map(item => (
                                <div
                                    key={item}
                                    className="lu-product-skeleton"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <div className="lu-home-empty" role="alert">
                            <h3>No pudimos cargar los productos</h3>
                            <p>
                                Intenta consultar el catálogo nuevamente.
                            </p>
                            <Link
                                to="/productos"
                                className="lu-btn lu-btn-secondary"
                            >
                                Ir al catálogo
                            </Link>
                        </div>
                    ) : featuredProducts.length === 0 ? (
                        <div className="lu-home-empty">
                            <span
                                className="lu-empty-icon"
                                aria-hidden="true"
                            >
                                🎮
                            </span>

                            <h3>Estamos preparando el próximo nivel</h3>

                            <p>
                                Actualmente no hay productos disponibles.
                                Vuelve pronto para descubrir novedades.
                            </p>

                            <Link
                                to="/productos"
                                className="lu-btn lu-btn-outline"
                            >
                                Explorar catálogo
                            </Link>
                        </div>
                    ) : (
                        <div className="lu-grid lu-grid-4">
                            {featuredProducts.map(product => (
                                <article
                                    key={product.id}
                                    className="lu-card lu-card-interactive lu-home-product"
                                >
                                    <div className="lu-product-visual">
                                        <ProductImage src={product.imagenUrl} alt={product.nombre}>
                                            <svg
                                                width="56"
                                                height="56"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <rect
                                                    x="2"
                                                    y="6"
                                                    width="20"
                                                    height="12"
                                                    rx="5"
                                                />
                                                <path d="M7 10v4M5 12h4" />
                                                <path d="M15 12h.01M19 10h.01" />
                                            </svg>
                                        </ProductImage>
                                    </div>

                                    <span className="lu-badge lu-badge-primary">
                                        Disponible
                                    </span>

                                    <h3>{product.nombre}</h3>

                                    <p className="lu-product-description">
                                        {product.descripcion ||
                                            'Descubre este producto en nuestro catálogo.'}
                                    </p>

                                    <strong className="lu-product-price">
                                        {formatPrice(product.precio)}
                                    </strong>

                                    <Link
                                        to="/productos"
                                        className="lu-btn lu-btn-secondary lu-btn-block"
                                    >
                                        Ver catálogo
                                    </Link>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* SOPORTE */}
                <section className="lu-section">
                    <span className="lu-eyebrow">
                        Estamos contigo
                    </span>

                    <h2 className="lu-section-title">
                        Tu experiencia gamer
                    </h2>

                    <div className="lu-grid lu-grid-3">
                        <Link
                            to="/contacto"
                            className="lu-card lu-card-interactive lu-support-card"
                        >
                            <span className="lu-support-icon" aria-hidden="true">
                                🎧
                            </span>

                            <div>
                                <h3>Centro de ayuda</h3>
                                <p>
                                    Estamos aquí para resolver tus dudas.
                                </p>
                            </div>

                            <span aria-hidden="true">→</span>
                        </Link>

                        <Link
                            to="/carrito"
                            className="lu-card lu-card-interactive lu-support-card"
                        >
                            <span className="lu-support-icon" aria-hidden="true">
                                🛒
                            </span>

                            <div>
                                <h3>Mi carrito</h3>
                                <p>
                                    Revisa tus productos seleccionados.
                                </p>
                            </div>

                            <span aria-hidden="true">→</span>
                        </Link>

                        <Link
                            to={user ? '/mi-cuenta' : '/registro'}
                            className="lu-card lu-card-interactive lu-support-card"
                        >
                            <span className="lu-support-icon" aria-hidden="true">
                                🎮
                            </span>

                            <div>
                                <h3>Comunidad LevelUp</h3>
                                <p>
                                    Tu espacio dentro del mundo gamer.
                                </p>
                            </div>

                            <span aria-hidden="true">→</span>
                        </Link>
                    </div>
                </section>

            </div>
        </main>
    );
}
