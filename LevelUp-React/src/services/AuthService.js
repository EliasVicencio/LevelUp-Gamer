
import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { normalizeRole, isAdminRole } from '../utils/roles';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    withCredentials: false
});

const publicAuthPaths = [
    '/api/auth/login',
    '/api/auth/register',
    '/api/admin/auth/login'
];

class AuthService {

    saveSession(data, requireAdmin = false) {
        if (!data || data.success === false) {
            throw new Error(data?.message || 'Error de autenticación');
        }

        if (!data.token || !data.user) {
            throw new Error('Respuesta de autenticación incompleta');
        }

        const userData = {
            ...data.user,
            rol: normalizeRole(data.user.rol || data.user.role)
        };

        if (requireAdmin && !isAdminRole(userData.rol)) {
            throw new Error('El usuario no tiene permisos de administrador');
        }

        // Limpiar información de sesiones anteriores
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminEmail');
        localStorage.removeItem('isAdmin');

        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(userData));

        // Compatibilidad temporal con servicios existentes
        if (isAdminRole(userData.rol)) {
            localStorage.setItem('adminToken', data.token);
            localStorage.setItem('adminEmail', userData.email);
        }

        return {
            ...data,
            user: userData
        };
    }

    getErrorMessage(error, fallback) {
        if (error.code === 'ECONNABORTED') {
            return 'La solicitud tardó demasiado. Intenta nuevamente.';
        }

        if (
            error.code === 'ERR_NETWORK' ||
            error.code === 'ECONNREFUSED'
        ) {
            return 'No se puede conectar al servidor.';
        }

        if (error.response) {
            const status = error.response.status;

            if (status === 401) {
                return 'Credenciales incorrectas';
            }

            if (status === 403) {
                return 'No tienes permisos para realizar esta acción';
            }

            if (status === 409) {
                return 'El registro ya existe';
            }

            return error.response.data?.message || fallback;
        }

        return error.message || fallback;
    }

    async login(loginData) {
        try {
            const response = await api.post(
                '/api/auth/login',
                loginData
            );

            return this.saveSession(response.data);

        } catch (error) {
            throw new Error(
                this.getErrorMessage(error, 'Error al iniciar sesión')
            );
        }
    }

    async adminLogin(email, password) {
        try {
            const response = await api.post(
                '/api/admin/auth/login',
                { email, password }
            );

            return this.saveSession(response.data, true);

        } catch (error) {
            throw new Error(
                this.getErrorMessage(
                    error,
                    'Error en el acceso administrativo'
                )
            );
        }
    }

    async register(registerData) {
        try {
            if (
                !registerData.nombre ||
                !registerData.email ||
                !registerData.password ||
                !registerData.confirmPassword
            ) {
                throw new Error(
                    'Todos los campos obligatorios deben estar completos'
                );
            }

            if (
                registerData.password !== registerData.confirmPassword
            ) {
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

            const response = await api.post(
                '/api/auth/register',
                registrationPayload
            );

            return this.saveSession(response.data);

        } catch (error) {
            throw new Error(
                this.getErrorMessage(error, 'Error en el registro')
            );
        }
    }

    logout() {
        [
            'token',
            'adminToken',
            'user',
            'isAdmin',
            'adminEmail',
            'carrito'
        ].forEach(key => localStorage.removeItem(key));
    }

    getCurrentUser() {
        try {
            const storedUser = localStorage.getItem('user');

            if (!storedUser) return null;

            const user = JSON.parse(storedUser);

            return {
                ...user,
                rol: normalizeRole(user.rol || user.role)
            };

        } catch {
            return null;
        }
    }

    getAuthToken() {
        return localStorage.getItem('token');
    }

    isAdmin() {
        const user = this.getCurrentUser();

        return (
            this.isAuthenticated() &&
            isAdminRole(user?.rol)
        );
    }

    isAuthenticated() {
        return Boolean(
            this.getAuthToken() && this.getCurrentUser()
        );
    }

    async verifyToken() {
        try {
            if (!this.getAuthToken()) return false;

            const response = await api.get('/api/auth/verify');

            return response.data.valid === true;

        } catch {
            return false;
        }
    }
}

export const authService = new AuthService();

api.interceptors.request.use(config => {
    const isPublicAuth = publicAuthPaths.includes(config.url);
    const token = authService.getAuthToken();

    if (isPublicAuth) {
        delete config.headers.Authorization;
    } else if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

api.interceptors.response.use(
    response => response,
    error => {
        const status = error.response?.status;
        const isPublicAuth = publicAuthPaths.includes(
            error.config?.url
        );

        // Un 403 no significa que la sesión haya expirado.
        if (status === 401 && !isPublicAuth) {
            const currentToken = authService.getAuthToken();
            const requestToken = error.config?.headers?.Authorization;

            if (
                currentToken &&
                requestToken === `Bearer ${currentToken}`
            ) {
                const loginPath = authService.isAdmin()
                    ? '/admin/login'
                    : '/login';

                authService.logout();

                window.location.replace(loginPath);
            }
        }

        return Promise.reject(error);
    }
);

export { api };
