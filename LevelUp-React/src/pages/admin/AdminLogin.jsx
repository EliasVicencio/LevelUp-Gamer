// src/pages/admin/AdminLogin.jsx (actualizado)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { adminLogin } = useAuth();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!formData.email || !formData.password) {
            setError('Por favor, completa todos los campos');
            setLoading(false);
            return;
        }

        try {
            const result = await adminLogin(formData.email, formData.password);
            
            if (result.success) {
                console.log('✅ Login de administrador exitoso');
                navigate('/admin/dashboard');
            } else {
                setError(result.error);
            }
        } catch (err) {
            console.error('❌ Error en login admin:', err);
            setError(err.message || 'Error al iniciar sesión. Verifica tus credenciales.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="card">
                        <div className="card-header bg-primary text-white">
                            <h4 className="mb-0">🔐 Acceso Administrativo</h4>
                        </div>
                        <div className="card-body">
                            <div className="alert alert-warning">
                                <strong>Acceso Restringido</strong> - Solo personal autorizado con permisos de administrador
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="email" className="form-label">Correo Electrónico</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        id="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="admin@tienda.com"
                                        disabled={loading}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="password" className="form-label">Contraseña</label>
                                    <input
                                        type="password"
                                        className="form-control"
                                        id="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Ingresa tu contraseña"
                                        disabled={loading}
                                        required
                                    />
                                </div>

                                {error && (
                                    <div className="alert alert-danger">
                                        {error}
                                    </div>
                                )}

                                <button 
                                    type="submit" 
                                    className="btn btn-primary w-100"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                            Verificando...
                                        </>
                                    ) : (
                                        '🔐 Acceder al Panel de Administración'
                                    )}
                                </button>
                            </form>

                            <div className="mt-4">
                                <h6>Credenciales de prueba:</h6>
                                <div className="bg-light p-3 rounded">
                                    <p className="mb-1">
                                        <strong>Email:</strong> admin@tienda.com
                                    </p>
                                    <p className="mb-0">
                                        <strong>Contraseña:</strong> admin123
                                    </p>
                                    <small className="text-muted mt-2 d-block">
                                        <em>Nota: Debes tener un usuario con rol ADMIN registrado en el sistema.</em>
                                    </small>
                                </div>
                            </div>
                            
                            <div className="mt-3 text-center">
                                <button 
                                    className="btn btn-link"
                                    onClick={() => navigate('/login')}
                                >
                                    ← Volver al login de usuario normal
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}