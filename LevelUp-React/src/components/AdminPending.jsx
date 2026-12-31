import React from 'react';
import { Link } from 'react-router-dom';
import { AdminIcon } from './AdminLayout';
import '../styles/admin-pending.css';

export default function AdminPending({
    icon,
    title,
    description,
    features = []
}) {
    return (
        <section className="lu-admin-panel lu-admin-pending">

            <div className="lu-admin-pending-intro">

                <div className="lu-admin-pending-icon">
                    <AdminIcon name={icon} size={42} />
                </div>

                <span className="lu-admin-status pending">
                    Próximamente
                </span>

                <h2>{title}</h2>

                <p>{description}</p>

            </div>

            <div className="lu-admin-pending-features">

                <h3>Próximas funcionalidades</h3>

                <div className="lu-admin-pending-grid">

                    {features.map(feature => (
                        <article
                            key={feature.title}
                            className="lu-admin-pending-feature"
                        >
                            <div className="lu-admin-pending-feature-icon">
                                <AdminIcon
                                    name={feature.icon}
                                    size={24}
                                />
                            </div>

                            <h4>{feature.title}</h4>

                            <p>{feature.description}</p>

                            <span className="lu-admin-pending-label">
                                Pendiente de integración
                            </span>

                        </article>
                    ))}

                </div>

            </div>

            <div className="lu-admin-pending-notice">

                <AdminIcon name="shield" size={24} />

                <div>
                    <strong>Módulo en desarrollo</strong>

                    <p>
                        Las operaciones de este módulo todavía
                        no están habilitadas. No se muestran
                        registros ni estadísticas simuladas.
                    </p>
                </div>

            </div>

            <div className="lu-admin-pending-actions">

                <Link
                    to="/admin/dashboard"
                    className="lu-btn lu-btn-primary"
                >
                    Volver al dashboard
                </Link>

                <Link
                    to="/admin/productos"
                    className="lu-btn lu-btn-outline"
                >
                    Gestionar productos
                </Link>

            </div>

        </section>
    );
}