
import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const {
        adminLogin,
        isAuthenticated,
        isAdmin,
        loading: authLoading
    } = useAuth();

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previous => ({
            ...previous,
            [name]: value
        }));

        if (error) {
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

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
            <div className="container mt-5 text-center">
                <div
                    className="spinner-border text-primary"
                    role="status"
                >
                    <span className="visually-hidden">
                        Cargando...
                    </span>
                </div>

                <p className="mt-3">
                    Verificando sesión...
                </p>
            </div>
        );
    }

    // Si ya existe una sesión administrativa,
    // no volver a mostrar el formulario.
    if (isAuthenticated() && isAdmin()) {
        return (
            <Navigate
                to="/admin/dashboard"
                replace
            />
        );
    }

    return (
        <div className="container mt-5 mb-5">
            <div className="row justify-content-center">
                <div className="col-lg-5 col-md-6">

                    <div className="card shadow-sm">

                        <div className="card-header bg-primary text-white">
                            <h4 className="mb-0">
                                🔐 Acceso Administrativo
                            </h4>
                        </div>

                        <div className="card-body p-4">

                            <div className="alert alert-warning">
                                <strong>Acceso restringido.</strong>

                                <div className="mt-1">
                                    Solo personal autorizado con permisos
                                    de administrador.
                                </div>
                            </div>

                            <form onSubmit={handleSubmit}>

                                {/* Correo */}
                                <div className="mb-3">
                                    <label
                                        htmlFor="email"
                                        className="form-label"
                                    >
                                        Correo Electrónico
                                    </label>

                                    <input
                                        type="email"
                                        className="form-control"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Ingresa tu correo"
                                        autoComplete="username"
                                        disabled={loading}
                                        required
                                    />
                                </div>

                                {/* Contraseña */}
                                <div className="mb-3">
                                    <label
                                        htmlFor="password"
                                        className="form-label"
                                    >
                                        Contraseña
                                    </label>

                                    <div className="input-group">

                                        <input
                                            type={
                                                showPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            className="form-control"
                                            id="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            placeholder="Ingresa tu contraseña"
                                            autoComplete="current-password"
                                            disabled={loading}
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            onClick={() => {
                                                setShowPassword(
                                                    previous => !previous
                                                );
                                            }}
                                            aria-label={
                                                showPassword
                                                    ? 'Ocultar contraseña'
                                                    : 'Mostrar contraseña'
                                            }
                                            disabled={loading}
                                        >
                                            {showPassword
                                                ? 'Ocultar'
                                                : 'Mostrar'}
                                        </button>

                                    </div>
                                </div>

                                {/* Errores */}
                                {error && (
                                    <div
                                        className="alert alert-danger"
                                        role="alert"
                                    >
                                        {error}
                                    </div>
                                )}

                                {/* Acceso */}
                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span
                                                className="spinner-border spinner-border-sm me-2"
                                                role="status"
                                                aria-hidden="true"
                                            />

                                            Verificando...
                                        </>
                                    ) : (
                                        '🔐 Acceder al Panel de Administración'
                                    )}
                                </button>

                            </form>

                            <hr className="my-4" />

                            <div className="text-center">

                                <Link
                                    to="/login"
                                    className="btn btn-link"
                                >
                                    ← Volver al acceso de clientes
                                </Link>

                                <div>
                                    <Link
                                        to="/"
                                        className="btn btn-link text-muted"
                                    >
                                        Volver al inicio
                                    </Link>
                                </div>

                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
