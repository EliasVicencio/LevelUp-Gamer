import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isAdminRole } from '../utils/roles';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import eldenring from '../assets/gaming/eldenring.jpg';

export default function Registro() {
    const [formData, setFormData] = useState({
        nombre: '',
        email: '',
        password: '',
        confirmPassword: '',
        telefono: '',
        direccion: '',
        fechaNacimiento: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const { register } = useAuth();

    const handleChange = event => {
        const { name, value } = event.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (error) setError('');
    };

    const handleSubmit = async event => {
        event.preventDefault();

        if (loading) return;

        setError('');

        const nombre = formData.nombre.trim();
        const email = formData.email.trim().toLowerCase();

        if (
            !nombre ||
            !email ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError(
                'Por favor, completa todos los campos obligatorios.'
            );
            return;
        }

        if (
            formData.password !==
            formData.confirmPassword
        ) {
            setError('Las contraseñas no coinciden.');
            return;
        }

        if (formData.password.length < 6) {
            setError(
                'La contraseña debe tener al menos 6 caracteres.'
            );
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            setError('Ingresa un correo electrónico válido.');
            return;
        }

        setLoading(true);

        try {
            const result = await register({
                ...formData,
                nombre,
                email,
                telefono: formData.telefono.trim(),
                direccion: formData.direccion.trim()
            });

            if (result.success) {
                const user = result.data.user;

                navigate(
                    isAdminRole(user.rol)
                        ? '/admin/dashboard'
                        : '/',
                    { replace: true }
                );
            } else {
                setError(
                    result.error ||
                    'No fue posible crear tu cuenta.'
                );
            }
        } catch (err) {
            setError(
                'Error al registrarse. Intenta nuevamente.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            variant="register"
            image={eldenring}
            imageTitle="Toda leyenda tiene un comienzo."
            imageDescription="Únete a LevelUp Gamer y comienza tu próxima aventura."
            imageCaption="Elden Ring"
            title="Crea tu cuenta"
            subtitle="Forma parte de nuestra comunidad gamer."
        >
            <form
                className="lu-auth-form"
                onSubmit={handleSubmit}
                aria-busy={loading}
            >
                <div className="lu-auth-section-title">
                    Datos de tu cuenta
                </div>

                <div className="lu-auth-fields">

                    <div className="lu-auth-field full">
                        <label htmlFor="registro-nombre">
                            Nombre completo *
                        </label>

                        <input
                            id="registro-nombre"
                            name="nombre"
                            className="lu-input"
                            value={formData.nombre}
                            onChange={handleChange}
                            placeholder="Tu nombre completo"
                            autoComplete="name"
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="lu-auth-field full">
                        <label htmlFor="registro-email">
                            Correo electrónico *
                        </label>

                        <input
                            id="registro-email"
                            type="email"
                            name="email"
                            className="lu-input"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="usuario@ejemplo.cl"
                            autoComplete="email"
                            disabled={loading}
                            required
                        />
                    </div>

                    <PasswordInput
                        id="registro-password"
                        name="password"
                        label="Contraseña *"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete="new-password"
                        disabled={loading}
                        hint="Mínimo 6 caracteres. Se recomienda una contraseña larga y única."
                    />

                    <PasswordInput
                        id="registro-confirm-password"
                        name="confirmPassword"
                        label="Confirmar contraseña *"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        autoComplete="new-password"
                        placeholder="Repite tu contraseña"
                        disabled={loading}
                    />

                </div>

                <div className="lu-auth-divider" />

                <div className="lu-auth-section-title">
                    Información adicional

                    <span>Opcional</span>
                </div>

                <div className="lu-auth-fields">

                    <div className="lu-auth-field">
                        <label htmlFor="registro-telefono">
                            Teléfono
                        </label>

                        <input
                            id="registro-telefono"
                            type="tel"
                            name="telefono"
                            className="lu-input"
                            value={formData.telefono}
                            onChange={handleChange}
                            placeholder="+56 9 1234 5678"
                            autoComplete="tel"
                            disabled={loading}
                        />
                    </div>

                    <div className="lu-auth-field">
                        <label htmlFor="registro-nacimiento">
                            Fecha de nacimiento
                        </label>

                        <input
                            id="registro-nacimiento"
                            type="date"
                            name="fechaNacimiento"
                            className="lu-input"
                            value={formData.fechaNacimiento}
                            onChange={handleChange}
                            autoComplete="bday"
                            disabled={loading}
                        />
                    </div>

                    <div className="lu-auth-field full">
                        <label htmlFor="registro-direccion">
                            Dirección
                        </label>

                        <textarea
                            id="registro-direccion"
                            name="direccion"
                            className="lu-input"
                            value={formData.direccion}
                            onChange={handleChange}
                            placeholder="Calle, número y comuna"
                            autoComplete="street-address"
                            disabled={loading}
                            rows="2"
                        />
                    </div>

                </div>

                {error && (
                    <div
                        className="lu-auth-error"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    className="lu-btn lu-btn-primary lu-btn-block"
                    disabled={loading}
                >
                    {loading && (
                        <span
                            className="lu-auth-spinner"
                            aria-hidden="true"
                        />
                    )}

                    {loading
                        ? 'Creando tu cuenta...'
                        : 'Crear mi cuenta'}
                </button>

                <p className="lu-auth-required">
                    * Campos obligatorios
                </p>

            </form>

            <div className="lu-auth-footer">
                <p>
                    ¿Ya tienes cuenta?{' '}
                    <Link to="/login">
                        Inicia sesión
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
}