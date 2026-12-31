
import React from 'react';
import { Link } from 'react-router-dom';

import cyberpunk from '../assets/gaming/cyberpunk.jpg';
import '../styles/catalogo.css';

export default function Ofertas() {
    return (
        <main className="lu-page lu-catalog lu-offers">
            <div className="lu-container">

                <section
                    className="lu-offers-hero"
                    style={{
                        '--offers-image': `url("${cyberpunk}")`
                    }}
                >
                    <div className="lu-offers-content">
                        <span className="lu-eyebrow">
                            LevelUp Gamer
                        </span>

                        <h1>
                            Próximo nivel.
                            <br />
                            <span>Nuevas ofertas.</span>
                        </h1>

                        <p>
                            Estamos preparando nuevas promociones
                            para nuestra comunidad gamer.
                        </p>

                        <Link
                            to="/productos"
                            className="lu-btn lu-btn-primary"
                        >
                            Explorar catálogo
                        </Link>
                    </div>
                </section>

                <section className="lu-section">
                    <div className="lu-catalog-empty">
                        <div className="lu-offers-icon">
                            <svg
                                width="38"
                                height="38"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 3h8l10 10-8 8L3 11Z" />
                                <circle cx="7.5" cy="7.5" r="1" />
                            </svg>
                        </div>

                        <span className="lu-eyebrow">
                            Próximamente
                        </span>

                        <h2>Las mejores oportunidades están por llegar</h2>

                        <p>
                            Por el momento no tenemos promociones
                            activas. Mientras tanto, descubre los
                            productos disponibles en nuestro catálogo.
                        </p>

                        <Link
                            to="/productos"
                            className="lu-btn lu-btn-outline"
                        >
                            Ver productos disponibles
                        </Link>
                    </div>
                </section>

            </div>
        </main>
    );
}
