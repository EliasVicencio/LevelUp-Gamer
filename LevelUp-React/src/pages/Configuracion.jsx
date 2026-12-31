import React from 'react';
import { Link } from 'react-router-dom';
import AccountLayout, {
    AccountIcon
} from '../components/AccountLayout';

const settings = [
    {
        icon: 'shield',
        title: 'Cambiar contraseña',
        description: 'Actualiza la contraseña de acceso a tu cuenta.'
    },
    {
        icon: 'shield',
        title: 'Autenticación en dos pasos',
        description: 'Añade una capa adicional de protección.'
    },
    {
        icon: 'bell',
        title: 'Notificaciones',
        description: 'Gestiona tus preferencias de comunicación.'
    },
    {
        icon: 'shield',
        title: 'Privacidad',
        description: 'Administra las preferencias de tus datos personales.'
    }
];

export default function Configuracion() {
    return (
        <AccountLayout
            title="Configuración"
            subtitle="Gestiona tus preferencias y la seguridad de tu cuenta."
        >
            <section className="lu-account-panel">

                <div className="lu-account-panel-heading">
                    <h2>Preferencias de cuenta</h2>

                    <p>
                        Personaliza tu experiencia LevelUp.
                    </p>
                </div>

                <div className="lu-account-setting">

                    <div className="lu-account-setting-icon">
                        <AccountIcon name="user" />
                    </div>

                    <div className="lu-account-setting-text">
                        <h3>Información personal</h3>

                        <p>
                            Consulta y edita localmente
                            los datos de tu perfil.
                        </p>
                    </div>

                    <Link
                        to="/mi-cuenta"
                        className="lu-btn lu-btn-outline"
                    >
                        Mi perfil
                    </Link>

                </div>

                {settings.map(item => (
                    <div
                        className="lu-account-setting"
                        key={item.title}
                    >
                        <div className="lu-account-setting-icon">
                            <AccountIcon name={item.icon} />
                        </div>

                        <div className="lu-account-setting-text">
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </div>

                        <span className="lu-account-status">
                            Próximamente
                        </span>
                    </div>
                ))}

            </section>

            <div className="lu-account-notice">
                <AccountIcon name="info" />

                <p>
                    Las opciones marcadas como próximamente
                    estarán disponibles cuando se complete
                    su integración con el servidor.
                </p>
            </div>

        </AccountLayout>
    );
}