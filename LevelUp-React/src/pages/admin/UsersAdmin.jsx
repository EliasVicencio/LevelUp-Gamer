import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { usuarioService } from '../../services/UsuarioService';
import { authService } from '../../services/AuthService';

export default function UsersAdmin() {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRole, setSelectedRole] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [stats, setStats] = useState({
        total: 0,
        activos: 0,
        admins: 0,
        usuarios: 0,
        inactivos: 0
    });
    const [isCheckingAuth, setIsCheckingAuth] = useState(true);
    const navigate = useNavigate();

    // Verificar si es admin al cargar - CORREGIDO
    useEffect(() => {
        const checkAuth = async () => {
            try {
                setIsCheckingAuth(true);
                console.log('🔐 Iniciando verificación de autenticación...');
                
                // Verificar autenticación
                const isAuthenticated = authService.isAuthenticated();
                console.log('🔍 Usuario autenticado:', isAuthenticated);
                
                if (!isAuthenticated) {
                    console.log('❌ Usuario no autenticado, redirigiendo a login');
                    navigate('/login');
                    return;
                }
                
                // Obtener usuario actual
                const currentUser = authService.getCurrentUser();
                console.log('👤 Usuario actual:', currentUser);
                
                // Verificar si es admin con más detalles
                const isAdmin = authService.isAdmin();
                console.log('🎯 ¿Es admin?', {
                    isAdmin: isAdmin,
                    userRole: currentUser?.rol || currentUser?.role || 'No definido',
                    user: currentUser
                });
                
                if (!isAdmin) {
                    console.warn('⚠️ Usuario no es administrador:', currentUser);
                    
                    // Mostrar mensaje de error
                    setError('❌ Acceso denegado. Solo los administradores pueden acceder a esta sección.');
                    
                    // Esperar 3 segundos antes de redirigir
                    setTimeout(() => {
                        console.log('↩️ Redirigiendo a página principal...');
                        navigate('/');
                    }, 3000);
                    
                    return;
                }
                
                console.log('✅ Usuario es administrador, cargando usuarios...');
                
                // Si es admin, cargar usuarios
                await cargarUsuarios();
                
            } catch (error) {
                console.error('❌ Error al verificar autenticación:', error);
                setError('Error al verificar permisos de administrador: ' + error.message);
            } finally {
                setIsCheckingAuth(false);
            }
        };

        checkAuth();
    }, [navigate]);

    const cargarUsuarios = async () => {
        try {
            setLoading(true);
            setError('');
            console.log('🔵 Cargando usuarios desde el backend...');
            
            const usuariosData = await usuarioService.obtenerUsuarios();
            console.log('✅ Usuarios cargados exitosamente:', {
                cantidad: usuariosData.length,
                datos: usuariosData
            });
            
            setUsers(usuariosData);
            setFilteredUsers(usuariosData);
            
            // Calcular estadísticas
            const total = usuariosData.length;
            const activos = usuariosData.filter(u => u.estado === 'ACTIVO').length;
            const admins = usuariosData.filter(u => u.rol === 'ADMIN').length;
            const usuarios = usuariosData.filter(u => u.rol === 'USER').length;
            
            setStats({
                total,
                activos,
                admins,
                usuarios,
                inactivos: total - activos
            });
            
            console.log('📊 Estadísticas calculadas:', {
                total,
                activos,
                admins,
                usuarios,
                inactivos: total - activos
            });
            
        } catch (err) {
            console.error('❌ Error al cargar usuarios:', err);
            setError(err.message || 'Error al cargar usuarios. Verifica la conexión con el servidor.');
            setUsers([]);
            setFilteredUsers([]);
        } finally {
            setLoading(false);
        }
    };

    // Filtrar usuarios
    useEffect(() => {
        let filtered = users;
        
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(user => 
                (user.nombre && user.nombre.toLowerCase().includes(term)) ||
                (user.email && user.email.toLowerCase().includes(term)) ||
                (user.telefono && user.telefono.includes(term))
            );
        }
        
        if (selectedRole !== 'all') {
            filtered = filtered.filter(user => user.rol === selectedRole);
        }
        
        setFilteredUsers(filtered);
    }, [searchTerm, selectedRole, users]);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleRoleFilter = (e) => {
        setSelectedRole(e.target.value);
    };

    const handleEliminarUsuario = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
            try {
                setError('');
                console.log(`🗑️ Intentando eliminar usuario ID: ${id}`);
                await usuarioService.eliminarUsuario(id);
                setSuccess('✅ Usuario eliminado correctamente');
                console.log(`✅ Usuario ${id} eliminado exitosamente`);
                await cargarUsuarios();
                
                // Limpiar mensaje después de 3 segundos
                setTimeout(() => setSuccess(''), 3000);
            } catch (err) {
                console.error(`❌ Error al eliminar usuario ${id}:`, err);
                setError(err.message || 'Error al eliminar usuario');
            }
        }
    };

    const handleCambiarEstado = async (id, estadoActual) => {
        try {
            setError('');
            const nuevoEstado = estadoActual === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
            console.log(`🔄 Cambiando estado del usuario ${id} de ${estadoActual} a ${nuevoEstado}`);
            
            await usuarioService.cambiarEstadoUsuario(id, nuevoEstado);
            setSuccess(`✅ Estado cambiado a ${nuevoEstado}`);
            console.log(`✅ Estado de usuario ${id} actualizado exitosamente`);
            
            await cargarUsuarios();
            
            // Limpiar mensaje después de 3 segundos
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error(`❌ Error al cambiar estado del usuario ${id}:`, err);
            setError(err.message || 'Error al cambiar estado');
        }
    };

    const handleCambiarRol = async (id, rolActual) => {
        try {
            setError('');
            const nuevoRol = rolActual === 'ADMIN' ? 'USER' : 'ADMIN';
            console.log(`🔄 Cambiando rol del usuario ${id} de ${rolActual} a ${nuevoRol}`);
            
            await usuarioService.cambiarRolUsuario(id, nuevoRol);
            setSuccess(`✅ Rol cambiado a ${nuevoRol}`);
            console.log(`✅ Rol de usuario ${id} actualizado exitosamente`);
            
            await cargarUsuarios();
            
            // Limpiar mensaje después de 3 segundos
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error(`❌ Error al cambiar rol del usuario ${id}:`, err);
            setError(err.message || 'Error al cambiar rol');
        }
    };

    const getStatusBadge = (estado) => {
        const estadoLower = estado ? estado.toLowerCase() : 'inactivo';
        
        const config = {
            activo: { class: 'bg-success', text: 'Activo' },
            activado: { class: 'bg-success', text: 'Activo' },
            activa: { class: 'bg-success', text: 'Activo' },
            inactive: { class: 'bg-secondary', text: 'Inactivo' },
            inactivo: { class: 'bg-secondary', text: 'Inactivo' },
            bloqueado: { class: 'bg-danger', text: 'Bloqueado' }
        };
        
        const badgeConfig = config[estadoLower] || config.inactivo;
        return <span className={`badge ${badgeConfig.class}`}>{badgeConfig.text}</span>;
    };

    const getRoleBadge = (rol) => {
        const rolLower = rol ? rol.toLowerCase() : 'user';
        
        const config = {
            admin: { class: 'bg-danger', text: 'Administrador' },
            user: { class: 'bg-primary', text: 'Usuario' },
            usuario: { class: 'bg-primary', text: 'Usuario' }
        };
        
        const badgeConfig = config[rolLower] || config.user;
        return <span className={`badge ${badgeConfig.class}`}>{badgeConfig.text}</span>;
    };

    const handleLogout = () => {
        console.log('🚪 Cerrando sesión desde panel de administración...');
        authService.logout();
        navigate('/login');
    };

    // Estado de carga para la verificación de autenticación
    if (isCheckingAuth) {
        return (
            <div className="container mt-5">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Verificando permisos...</span>
                    </div>
                    <p className="mt-3">Verificando permisos de administrador...</p>
                    <small className="text-muted">
                        Por favor, espera mientras verificamos tus credenciales.
                    </small>
                </div>
            </div>
        );
    }

    // Si hay error de permisos, mostrar mensaje específico
    if (error && (error.includes('Acceso denegado') || error.includes('Solo los administradores'))) {
        return (
            <div className="container mt-5">
                <div className="alert alert-danger">
                    <h4 className="alert-heading">❌ Acceso Denegado</h4>
                    <p>{error}</p>
                    <p className="mb-0">
                        <strong>Usuario actual:</strong> {authService.getCurrentUser()?.nombre || 'No disponible'} ({authService.getCurrentUser()?.email || 'No disponible'})
                    </p>
                    <p className="mb-3">
                        <strong>Rol detectado:</strong> {authService.getCurrentUser()?.rol || authService.getCurrentUser()?.role || 'No definido'}
                    </p>
                    <div className="d-flex gap-2">
                        <Link to="/" className="btn btn-primary">
                            Volver al inicio
                        </Link>
                        <button 
                            className="btn btn-outline-secondary"
                            onClick={() => {
                                console.log('📋 Información de debug:', {
                                    localStorageUser: localStorage.getItem('user'),
                                    isAuthenticated: authService.isAuthenticated(),
                                    isAdmin: authService.isAdmin(),
                                    user: authService.getCurrentUser()
                                });
                                alert('Información de debug en consola (F12 → Console)');
                            }}
                        >
                            ℹ️ Ver información de debug
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (loading && !isCheckingAuth) {
        return (
            <div className="container mt-5">
                <div className="text-center">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </div>
                    <p className="mt-3">Cargando usuarios...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h1>👥 Gestión de Usuarios</h1>
                    <p className="text-muted">Administra los usuarios registrados en la plataforma</p>
                    <small className="text-muted">
                        Usuario actual: <strong>{authService.getCurrentUser()?.nombre || 'Admin'}</strong> 
                        ({authService.getCurrentUser()?.email || 'admin@email.com'})
                    </small>
                </div>
                <div className="d-flex gap-2">
                    <Link to="/perfil" className="btn btn-outline-primary btn-sm">
                        👤 Mi Perfil
                    </Link>
                    <button className="btn btn-outline-danger btn-sm" onClick={handleLogout}>
                        🚪 Cerrar Sesión
                    </button>
                </div>
            </div>

            {/* Botón de debug (solo en desarrollo) */}
            {process.env.NODE_ENV === 'development' && (
                <div className="mb-3">
                    <button 
                        className="btn btn-sm btn-outline-info"
                        onClick={() => {
                            console.log('🐛 DEBUG - Información completa:', {
                                user: authService.getCurrentUser(),
                                isAdmin: authService.isAdmin(),
                                localStorage: {
                                    user: localStorage.getItem('user'),
                                    token: localStorage.getItem('token')
                                },
                                usersData: users,
                                stats: stats
                            });
                            alert('Información de debug enviada a consola (F12 → Console)');
                        }}
                    >
                        🐛 Debug Info
                    </button>
                </div>
            )}

            {/* Mensajes de error/éxito */}
            {error && !error.includes('Acceso denegado') && (
                <div className="alert alert-danger alert-dismissible fade show" role="alert">
                    <strong>❌ Error:</strong> {error}
                    <button type="button" className="btn-close" onClick={() => setError('')}></button>
                </div>
            )}
            
            {success && (
                <div className="alert alert-success alert-dismissible fade show" role="alert">
                    <strong>✅ Éxito:</strong> {success}
                    <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
                </div>
            )}

            {/* Estadísticas */}
            <div className="row mb-4">
                <div className="col-md-3">
                    <div className="card text-white bg-primary">
                        <div className="card-body">
                            <h5 className="card-title">Total Usuarios</h5>
                            <h2 className="card-text">{stats.total}</h2>
                            <small className="opacity-75">Usuarios en el sistema</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-success">
                        <div className="card-body">
                            <h5 className="card-title">Usuarios Activos</h5>
                            <h2 className="card-text">{stats.activos}</h2>
                            <small className="opacity-75">{Math.round((stats.activos / stats.total) * 100)}% del total</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-info">
                        <div className="card-body">
                            <h5 className="card-title">Administradores</h5>
                            <h2 className="card-text">{stats.admins}</h2>
                            <small className="opacity-75">{Math.round((stats.admins / stats.total) * 100)}% del total</small>
                        </div>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card text-white bg-warning">
                        <div className="card-body">
                            <h5 className="card-title">Usuarios Normales</h5>
                            <h2 className="card-text">{stats.usuarios}</h2>
                            <small className="opacity-75">{Math.round((stats.usuarios / stats.total) * 100)}% del total</small>
                        </div>
                    </div>
                </div>
            </div>

            {/* Controles de búsqueda y filtro */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-8">
                            <div className="input-group">
                                <span className="input-group-text">🔍</span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Buscar por nombre, email o teléfono..."
                                    value={searchTerm}
                                    onChange={handleSearch}
                                />
                                {searchTerm && (
                                    <button 
                                        className="btn btn-outline-secondary" 
                                        type="button"
                                        onClick={() => setSearchTerm('')}
                                    >
                                        ✕ Limpiar
                                    </button>
                                )}
                            </div>
                        </div>
                        <div className="col-md-4">
                            <select 
                                className="form-select" 
                                value={selectedRole} 
                                onChange={handleRoleFilter}
                            >
                                <option value="all">👥 Todos los roles</option>
                                <option value="USER">👤 Usuarios</option>
                                <option value="ADMIN">👑 Administradores</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabla de usuarios */}
            <div className="card">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h5 className="card-title mb-0">
                            👥 Usuarios ({filteredUsers.length} de {users.length})
                        </h5>
                        <div className="d-flex gap-2">
                            <button 
                                className="btn btn-outline-secondary btn-sm"
                                onClick={cargarUsuarios}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                        Actualizando...
                                    </>
                                ) : '🔄 Actualizar'}
                            </button>
                            <Link 
                                to="/admin/dashboard" 
                                className="btn btn-outline-primary btn-sm"
                            >
                                ← Volver al Dashboard
                            </Link>
                        </div>
                    </div>
                    
                    <div className="table-responsive">
                        <table className="table table-striped table-hover">
                            <thead className="table-dark">
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Email</th>
                                    <th>Teléfono</th>
                                    <th>Rol</th>
                                    <th>Estado</th>
                                    <th>Fecha Registro</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4">
                                            <div className="text-muted">
                                                <i className="bi bi-people fs-1"></i>
                                                <p className="mt-2 mb-0">No se encontraron usuarios</p>
                                                {searchTerm && (
                                                    <small>
                                                        Intenta con otros términos de búsqueda o{" "}
                                                        <button 
                                                            className="btn btn-link p-0"
                                                            onClick={() => setSearchTerm('')}
                                                        >
                                                            limpiar la búsqueda
                                                        </button>
                                                    </small>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredUsers.map(user => (
                                        <tr key={user.id}>
                                            <td className="fw-bold">#{user.id}</td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2" 
                                                         style={{ width: '30px', height: '30px' }}>
                                                        <span className="text-white fw-bold">
                                                            {user.nombre ? user.nombre.charAt(0).toUpperCase() : 'U'}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <div>{user.nombre || 'Sin nombre'}</div>
                                                        <small className="text-muted">{user.direccion || 'Sin dirección'}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{user.email}</td>
                                            <td>{user.telefono || 'No especificado'}</td>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    {getRoleBadge(user.rol)}
                                                    <button 
                                                        className="btn btn-sm btn-outline-secondary"
                                                        onClick={() => handleCambiarRol(user.id, user.rol)}
                                                        title={`Cambiar a ${user.rol === 'ADMIN' ? 'Usuario' : 'Administrador'}`}
                                                        disabled={user.rol === 'ADMIN' && stats.admins <= 1} // No dejar sin admins
                                                    >
                                                        {user.rol === 'ADMIN' ? '⬇️' : '⬆️'}
                                                    </button>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="d-flex align-items-center gap-2">
                                                    {getStatusBadge(user.estado)}
                                                    <button 
                                                        className={`btn btn-sm ${user.estado === 'ACTIVO' ? 'btn-outline-warning' : 'btn-outline-success'}`}
                                                        onClick={() => handleCambiarEstado(user.id, user.estado)}
                                                        title={user.estado === 'ACTIVO' ? 'Desactivar' : 'Activar'}
                                                    >
                                                        {user.estado === 'ACTIVO' ? '⏸️' : '▶️'}
                                                    </button>
                                                </div>
                                            </td>
                                            <td>
                                                {user.fechaRegistro ? 
                                                    new Date(user.fechaRegistro).toLocaleDateString('es-ES', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    }) : 
                                                    'No disponible'
                                                }
                                            </td>
                                            <td>
                                                <div className="btn-group">
                                                    <Link 
                                                        to={`/admin/usuarios/${user.id}`}
                                                        className="btn btn-info btn-sm"
                                                        title="Ver detalles"
                                                    >
                                                        👁️
                                                    </Link>
                                                    <button 
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleEliminarUsuario(user.id)}
                                                        title="Eliminar usuario"
                                                        disabled={user.rol === 'ADMIN' && stats.admins <= 1}
                                                    >
                                                        🗑️
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}