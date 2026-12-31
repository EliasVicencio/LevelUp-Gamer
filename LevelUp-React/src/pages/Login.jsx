import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isAdminRole } from '../utils/roles';
import AuthLayout from '../components/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import cyberpunk from '../assets/gaming/cyberpunk.jpg';

export default function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const { login } = useAuth();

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

        const email = formData.email.trim().toLowerCase();

        if (!email || !formData.password) {
            setError('Por favor, completa todos los campos.');
            return;
        }

        setLoading(true);

        try {
            const result = await login(
                email,
                formData.password
            );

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
                    'No fue posible iniciar sesión.'
                );
            }
        } catch (err) {
            setError(
                'Error al iniciar sesión. Intenta nuevamente.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            image={cyberpunk}
            imageTitle="Tu próxima aventura comienza aquí."
            imageDescription="Explora el universo gaming y lleva tu experiencia al siguiente nivel."
            imageCaption="Cyberpunk 2077"
            title="Bienvenido de vuelta"
            subtitle="Inicia sesión para continuar tu aventura."
        >
            <form
                className="lu-auth-form"
                onSubmit={handleSubmit}
                aria-busy={loading}
            >
                <div className="lu-auth-field">

                    <label htmlFor="login-email">
                        Correo electrónico
                    </label>

                    <input
                        id="login-email"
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
                    id="login-password"
                    name="password"
                    label="Contraseña"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                />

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
                        ? 'Iniciando sesión...'
                        : 'Iniciar sesión'}
                </button>

            </form>

            <div className="lu-auth-footer">

                <p>
                    ¿No tienes cuenta?{' '}
                    <Link to="/registro">
                        Regístrate
                    </Link>
                </p>

                <div className="lu-auth-divider" />

                <Link
                    to="/admin/login"
                    className="lu-auth-admin-link"
                >
                    <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        aria-hidden="true"
                    >
                        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                        <path d="m9 12 2 2 4-4" />
                    </svg>

                    Acceso administrativo
                </Link>

            </div>
        </AuthLayout>
    );
}