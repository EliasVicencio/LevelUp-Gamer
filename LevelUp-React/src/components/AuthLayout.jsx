import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/auth.css';

export default function AuthLayout({
    image,
    imageTitle,
    imageDescription,
    imageCaption,
    title,
    subtitle,
    variant = 'login',
    children
}) {
    return (
        <main className={`lu-page lu-auth lu-auth-${variant}`}>
            <div className="lu-container">

                <div className="lu-auth-layout">

                    <div
                        className="lu-auth-visual"
                        style={{
                            '--auth-image': `url("${image}")`
                        }}
                    >
                        <div className="lu-auth-visual-content">
                            <span className="lu-auth-tag">
                                NEXT LEVEL GAMING
                            </span>

                            <h2>{imageTitle}</h2>

                            <p>{imageDescription}</p>

                            <span className="lu-auth-image-caption">
                                {imageCaption}
                            </span>
                        </div>
                    </div>

                    <section className="lu-auth-panel">

                        <Link
                            to="/"
                            className="lu-auth-back"
                        >
                            ← Volver al inicio
                        </Link>

                        <div className="lu-auth-brand">
                            <svg
                                width="36"
                                height="36"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <rect
                                    x="2"
                                    y="6"
                                    width="20"
                                    height="12"
                                    rx="5"
                                />
                                <path d="M7 10v4M5 12h4M15 12h.01M19 10h.01" />
                            </svg>

                            <span>
                                LEVEL<strong>UP</strong> GAMER
                            </span>
                        </div>

                        <div className="lu-auth-heading">
                            <h1>{title}</h1>
                            <p>{subtitle}</p>
                        </div>

                        {children}

                    </section>
                </div>
            </div>
        </main>
    );
}