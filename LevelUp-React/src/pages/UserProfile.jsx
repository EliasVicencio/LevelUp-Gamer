import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AccountLayout, {
    AccountIcon
} from '../components/AccountLayout';

const emptyForm = {
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    fechaNacimiento: ''
};

const getFormData = user => ({
    nombre: user?.nombre || '',
    email: user?.email || '',
    telefono: user?.telefono || '',
    direccion: user?.direccion || '',
    fechaNacimiento: String(
        user?.fechaNacimiento || ''
    ).slice(0, 10)
});

const formatDate = (value, includeTime = false) => {
    if (!value) return 'No disponible';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'No disponible';
    }

    return includeTime
        ? date.toLocaleString('es-CL')
        : date.toLocaleDateString('es-CL');
};

const formatRole = role => {
    const value = String(role || '')
        .trim()
        .toLowerCase()
        .replace(/^role_/, '');

    const roles = {
        admin: 'Administrador',
        cliente: 'Cliente',
        user: 'Cliente',
        moderador: 'Moderador'
    };

    return roles[value] || role || 'No disponible';
};

export default function UserProfile() {
    const { user, updateUser } = useAuth();

    const [formData, setFormData] = useState(emptyForm);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user) {
            setFormData(getFormData(user));
        }
    }, [user]);

    const handleChange = event => {
        const { name, value } = event.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        setError('');
        setSuccess('');
    };

    const handleSubmit = event => {
        event.preventDefault();

        if (!user) return;

        setError('');
        setSuccess('');

        const nombre = formData.nombre.trim();

        if (!nombre) {
            setError('Ingresa tu nombre completo.');
            return;
        }

        try {
            updateUser({
                ...user,
                nombre,
                telefono: formData.telefono.trim(),
                direccion: formData.direccion.trim(),
                fechaNacimiento: formData.fechaNacimiento
            });

            setSuccess(
                'Cambios guardados localmente. No se han sincronizado con el servidor.'
            );
        } catch (err) {
            setError(
                'No fue posible guardar los cambios locales.'
            );
        }
    };

    const handleReset = () => {
        setFormData(getFormData(user));
        setError('');
        setSuccess('');
    };

    const firstName =
        user?.nombre?.trim().split(/\s+/)[0] || 'Gamer';

    const status = String(user?.estado || '')
        .trim()
        .toLowerCase();

    const statusLabels = {
        activo: 'Activo',
        inactivo: 'Inactivo',
        bloqueado: 'Bloqueado'
    };

    return (
        <AccountLayout
            title="Mi cuenta"
            subtitle="Administra tu perfil y tu experiencia LevelUp."
        >
            <section className="lu-account-welcome">

                <div>
                    <span className="lu-eyebrow">
                        LEVELUP GAMER
                    </span>

                    <h2>Hola, {firstName}</h2>

                    <p>
                        Tu próxima aventura comienza aquí.
                    </p>
                </div>

                <div className="lu-account-welcome-icon">
                    <AccountIcon name="user" size={46} />
                </div>

            </section>

            <div className="lu-account-quick-links">

                <Link
                    to="/mis-pedidos"
                    className="lu-account-quick-link"
                >
                    <AccountIcon name="package" />

                    <strong>Mis pedidos</strong>

                    <span>Historial de compras</span>
                </Link>

                <Link
                    to="/historial-pagos"
                    className="lu-account-quick-link"
                >
                    <AccountIcon name="wallet" />

                    <strong>Mis pagos</strong>

                    <span>Movimientos de cuenta</span>
                </Link>

                <Link
                    to="/configuracion"
                    className="lu-account-quick-link"
                >
                    <AccountIcon name="shield" />

                    <strong>Configuración</strong>

                    <span>Preferencias y seguridad</span>
                </Link>

            </div>

            <section className="lu-account-panel">

                <div className="lu-account-panel-heading">
                    <h2>Información de la cuenta</h2>

                    <p>
                        Consulta los datos asociados a tu sesión.
                    </p>
                </div>

                <dl className="lu-account-details">

                    <div>
                        <dt>Rol de usuario</dt>
                        <dd>{formatRole(user?.rol)}</dd>
                    </div>

                    <div>
                        <dt>Estado de la cuenta</dt>

                        <dd>
                            <span
                                className={`lu-account-status ${
                                    status === 'activo'
                                        ? 'success'
                                        : ''
                                }`}
                            >
                                {statusLabels[status] ||
                                    user?.estado ||
                                    'No disponible'}
                            </span>
                        </dd>
                    </div>

                    <div>
                        <dt>Fecha de registro</dt>

                        <dd>
                            {formatDate(user?.fechaRegistro)}
                        </dd>
                    </div>

                    <div>
                        <dt>Último acceso</dt>

                        <dd>
                            {formatDate(
                                user?.ultimoAcceso,
                                true
                            )}
                        </dd>
                    </div>

                </dl>

            </section>

            <section className="lu-account-panel">

                <div className="lu-account-panel-heading">
                    <h2>Datos personales</h2>

                    <p>
                        Gestiona la información de tu perfil.
                    </p>
                </div>

                <div className="lu-account-notice">

                    <AccountIcon name="info" />

                    <p>
                        La edición del perfil funciona en modo
                        local. Los cambios todavía no se guardan
                        en la base de datos.
                    </p>

                </div>

                <form
                    className="lu-account-form"
                    onSubmit={handleSubmit}
                >
                    <div className="lu-account-fields">

                        <div className="lu-account-field">

                            <label htmlFor="profile-nombre">
                                Nombre completo
                            </label>

                            <input
                                id="profile-nombre"
                                name="nombre"
                                className="lu-input"
                                value={formData.nombre}
                                onChange={handleChange}
                                autoComplete="name"
                                required
                            />

                        </div>

                        <div className="lu-account-field">

                            <label htmlFor="profile-email">
                                Correo electrónico
                            </label>

                            <input
                                id="profile-email"
                                type="email"
                                className="lu-input"
                                value={formData.email}
                                autoComplete="email"
                                readOnly
                                aria-describedby="profile-email-hint"
                            />

                            <small id="profile-email-hint">
                                El cambio de correo requiere
                                integración con el servidor.
                            </small>

                        </div>

                        <div className="lu-account-field">

                            <label htmlFor="profile-telefono">
                                Teléfono
                            </label>

                            <input
                                id="profile-telefono"
                                type="tel"
                                name="telefono"
                                className="lu-input"
                                value={formData.telefono}
                                onChange={handleChange}
                                autoComplete="tel"
                                placeholder="+56 9 1234 5678"
                            />

                        </div>

                        <div className="lu-account-field">

                            <label htmlFor="profile-nacimiento">
                                Fecha de nacimiento
                            </label>

                            <input
                                id="profile-nacimiento"
                                type="date"
                                name="fechaNacimiento"
                                className="lu-input"
                                value={formData.fechaNacimiento}
                                onChange={handleChange}
                                autoComplete="bday"
                            />

                        </div>

                        <div className="lu-account-field full">

                            <label htmlFor="profile-direccion">
                                Dirección
                            </label>

                            <textarea
                                id="profile-direccion"
                                name="direccion"
                                className="lu-input"
                                value={formData.direccion}
                                onChange={handleChange}
                                autoComplete="street-address"
                                placeholder="Calle, número y comuna"
                                rows="3"
                            />

                        </div>

                    </div>

                    {error && (
                        <div
                            className="lu-account-message error"
                            role="alert"
                        >
                            {error}
                        </div>
                    )}

                    {success && (
                        <div
                            className="lu-account-message success"
                            role="status"
                        >
                            {success}
                        </div>
                    )}

                    <div className="lu-account-actions">

                        <button
                            type="submit"
                            className="lu-btn lu-btn-primary"
                        >
                            Guardar cambios locales
                        </button>

                        <button
                            type="button"
                            className="lu-btn lu-btn-outline"
                            onClick={handleReset}
                        >
                            Restablecer
                        </button>

                    </div>

                </form>

            </section>
        </AccountLayout>
    );
}