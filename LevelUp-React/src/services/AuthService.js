import axios from 'axios';

// Configuración base
const API_BASE_URL = 'http://localhost:8080';

// Crear instancia de axios con configuración
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    withCredentials: false
});

class AuthService {
    // Login general (para usuarios normales y admin)
    async login(loginData) {
        try {
            console.log('🔵 [AuthService] Iniciando login...', { email: loginData.email });
            
            const response = await api.post('/api/auth/login', loginData);
            
            console.log('✅ [AuthService] Login exitoso:', {
                status: response.status,
                data: response.data
            });
            
            if (response.data && response.data.success !== false) {
                // Guardar token JWT
                if (response.data.token) {
                    localStorage.setItem('token', response.data.token);
                    console.log('🔑 Token JWT guardado en localStorage');
                }
                
                // Guardar usuario
                if (response.data.user) {
                    const userData = response.data.user;
                    localStorage.setItem('user', JSON.stringify(userData));
                    console.log('👤 Usuario guardado:', userData);
                    
                    // Guardar rol específico si es admin
                    if (userData.rol === 'ADMIN') {
                        localStorage.setItem('isAdmin', 'true');
                    }
                }
                
                return response.data;
            } else {
                const errorMessage = response.data.message || 'Error en el login';
                throw new Error(errorMessage);
            }
            
        } catch (error) {
            console.error('❌ [AuthService] Error en login:', error);
            
            let errorMessage = 'Error de conexión con el servidor';
            
            if (error.code === 'ECONNABORTED') {
                errorMessage = 'La solicitud tardó demasiado. Intenta nuevamente.';
            } else if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
                errorMessage = 'No se puede conectar al servidor. Verifica que el backend esté corriendo en http://localhost:8080';
            } else if (error.response) {
                if (error.response.status === 401) {
                    errorMessage = 'Credenciales incorrectas';
                } else if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            }
            
            throw new Error(errorMessage);
        }
    }

    // Login específico para administrador (usa el mismo endpoint pero verifica rol)
    async adminLogin(email, password) {
        try {
            console.log('🔵 [AuthService] Iniciando login de administrador...', { email });
            
            const response = await api.post('/api/auth/login', {
                email,
                password
            });
            
            console.log('✅ [AuthService] Login admin exitoso:', response.data);
            
            if (response.data && response.data.success !== false) {
                const userData = response.data.user;
                
                // Verificar que el usuario tenga rol de ADMIN
                if (userData.rol !== 'ADMIN') {
                    throw new Error('El usuario no tiene permisos de administrador');
                }
                
                // Guardar token JWT
                if (response.data.token) {
                    localStorage.setItem('token', response.data.token);
                    localStorage.setItem('adminToken', response.data.token); // También guardar como adminToken
                }
                
                // Guardar datos de usuario
                localStorage.setItem('user', JSON.stringify(userData));
                localStorage.setItem('isAdmin', 'true');
                localStorage.setItem('adminEmail', email);
                
                return response.data;
            } else {
                throw new Error(response.data.message || 'Error en el login de administrador');
            }
            
        } catch (error) {
            console.error('❌ [AuthService] Error en login admin:', error);
            
            let errorMessage = 'Error de conexión con el servidor';
            
            if (error.response) {
                if (error.response.status === 401) {
                    errorMessage = 'Credenciales de administrador incorrectas';
                } else if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            throw new Error(errorMessage);
        }
    }

    async register(registerData) {
        try {
            console.log('🔵 [AuthService] Iniciando registro...', { 
                email: registerData.email,
                nombre: registerData.nombre 
            });
            
            // Validación básica
            if (!registerData.nombre || !registerData.email || !registerData.password || !registerData.confirmPassword) {
                throw new Error('Todos los campos obligatorios deben estar completos');
            }
            
            if (registerData.password !== registerData.confirmPassword) {
                throw new Error('Las contraseñas no coinciden');
            }
            
            const registrationPayload = {
                nombre: registerData.nombre.trim(),
                email: registerData.email.toLowerCase().trim(),
                password: registerData.password,
                confirmPassword: registerData.confirmPassword,
                telefono: registerData.telefono || null,
                direccion: registerData.direccion || null,
                fechaNacimiento: registerData.fechaNacimiento || null
            };
            
            console.log('📤 [AuthService] Enviando datos de registro:', registrationPayload);
            
            const response = await api.post('/api/auth/register', registrationPayload);
            
            console.log('✅ [AuthService] Registro exitoso:', response.data);
            
            if (response.data && response.data.success !== false) {
                if (response.data.token) {
                    localStorage.setItem('token', response.data.token);
                }
                
                if (response.data.user) {
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                }
                
                return response.data;
            } else {
                throw new Error(response.data.message || 'Error en el registro');
            }
            
        } catch (error) {
            console.error('❌ [AuthService] Error en registro:', error);
            
            let errorMessage = 'Error de conexión con el servidor';
            
            if (error.response) {
                if (error.response.status === 409) {
                    errorMessage = 'El email ya está registrado';
                } else if (error.response.status === 400) {
                    errorMessage = 'Datos inválidos en el formulario';
                } else if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            }
            
            throw new Error(errorMessage);
        }
    }

    logout() {
        console.log('🔴 [AuthService] Cerrando sesión...');
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('user');
        localStorage.removeItem('isAdmin');
        localStorage.removeItem('adminEmail');
        localStorage.removeItem('carrito');
    }

    getCurrentUser() {
        const userStr = localStorage.getItem('user');
        try {
            return userStr ? JSON.parse(userStr) : null;
        } catch (e) {
            console.error('❌ [AuthService] Error al parsear usuario:', e);
            return null;
        }
    }

    getAuthToken() {
        return localStorage.getItem('token') || localStorage.getItem('adminToken');
    }

    isAdmin() {
        const user = this.getCurrentUser();
        const isAdminStored = localStorage.getItem('isAdmin') === 'true';
        
        // Verificar de múltiples formas
        return (user && (user.rol === 'ADMIN' || user.role === 'ROLE_ADMIN' || user.role === 'ADMIN')) || isAdminStored;
    }

    isAuthenticated() {
        const token = this.getAuthToken();
        return !!token;
    }
    
    // Verificar token con el servidor
    async verifyToken() {
        try {
            const token = this.getAuthToken();
            if (!token) return false;
            
            const response = await api.get('/api/auth/verify', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            return response.data.valid === true;
        } catch (error) {
            console.error('❌ Error verificando token:', error);
            return false;
        }
    }
}

// Interceptor para agregar el token a las requests
api.interceptors.request.use(
    config => {
        const token = new AuthService().getAuthToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        console.log(`📤 [Axios Request] ${config.method?.toUpperCase() || 'GET'} ${config.baseURL}${config.url}`);
        return config;
    },
    error => {
        console.error('❌ [Axios Request Error]', error);
        return Promise.reject(error);
    }
);

// Interceptor para respuestas
api.interceptors.response.use(
    response => {
        console.log(`📥 [Axios Response] ${response.status} ${response.config.method?.toUpperCase() || 'GET'} ${response.config.url}`);
        return response;
    },
    error => {
        console.error('❌ [Axios Response Error]', {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            statusText: error.response?.statusText,
            message: error.message
        });
        
        // Si es error 401 o 403, limpiar localStorage
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            new AuthService().logout();
            if (window.location.pathname !== '/login') {
                window.location.href = '/login';
            }
        }
        
        return Promise.reject(error);
    }
);

// Crear instancia del servicio
export const authService = new AuthService();

// Exportar api para uso en otros servicios
export { api };