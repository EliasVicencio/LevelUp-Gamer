import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthLayout from '../../components/AuthLayout';
import PasswordInput from '../../components/PasswordInput';
import pcGamer from '../../assets/gaming/pc_gamer.jpg';

export default function AdminLogin() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const {
        adminLogin,
        isAuthenticated,
        isAdmin,
        loading: authLoading
    } = useAuth();

    const handleChange = event => {
        const { name, value } = event.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        if (error) setError('');
    };

    const handleSubmit = async event => {
        event.preventDefault();

        if (loading) return;

        const email = formData.email.trim().toLowerCase();
        const password = formData.password;

        if (!email || !password) {
            setError('Por favor, completa todos los campos.');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const result = await adminLogin(email, password);

            if (result?.success) {
                setFormData({
                    email: '',
                    password: ''
                });

                navigate('/admin/dashboard', {
                    replace: true
                });
            } else {
                setError(
                    result?.error ||
                    'No fue posible iniciar sesión como administrador.'
                );
            }
        } catch (err) {
            setError(
                err.message ||
                'Error al iniciar sesión. Verifica tus credenciales.'
            );
        } finally {
            setLoading(false);
        }
    };

    if (authLoading) {
        return (
            <main className="lu-page">
                <div className="lu-container py-5 text-center">
                    <span
                        className="lu-auth-spinner"
                        aria-hidden="true"
                    />

                    <p role="status">
                        Verificando sesión...
                    </p>
                </div>
            </main>
        );
    }

    if (isAuthenticated() && isAdmin()) {
        return (
            <Navigate
                to="/admin/dashboard"
                replace
            />
        );
    }

    return (
        <AuthLayout
            variant="admin"
            image={pcGamer}
            imageTitle="El control está en tus manos."
            imageDescription="Administra el catálogo y los usuarios de LevelUp Gamer desde un solo lugar."
            imageCaption="LEVELUP MANAGEMENT"
            title="Acceso administrativo"
            subtitle="Ingresa tus credenciales para acceder al panel."
        >
            <div className="lu-admin-login-notice">

                <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                >
                    <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                    <path d="m9 12 2 2 4-4" />
                </svg>

                <div>
                    <strong>Acceso restringido</strong>

                    <p>
                        Exclusivo para usuarios con permisos
                        de administrador.
                    </p>
                </div>

            </div>

            <form
                className="lu-auth-form"
                onSubmit={handleSubmit}
                aria-busy={loading}
            >
                <div className="lu-auth-field">

                    <label htmlFor="admin-login-email">
                        Correo electrónico
                    </label>

                    <input
                        id="admin-login-email"
                        type="email"
                        name="email"
                        className="lu-input"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="administrador@ejemplo.cl"
                        autoComplete="username"
                        disabled={loading}
                        required
                    />

                </div>

                <PasswordInput
                    id="admin-login-password"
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
                        ? 'Verificando credenciales...'
                        : 'Acceder al panel'}
                </button>

            </form>

            <div className="lu-auth-footer">

                <div className="lu-auth-divider" />

                <Link to="/login">
                    ← Volver al acceso de clientes
                </Link>

            </div>

        </AuthLayout>
    );
}