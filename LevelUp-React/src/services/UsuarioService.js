import { api } from './AuthService';

class UsuarioService {
    constructor() {
        this.baseURL = '/api';
    }

    // Obtener todos los usuarios (admin)
    async obtenerUsuarios() {
        try {
            console.log('🔵 [UsuarioService] Obteniendo usuarios...');
            
            const response = await api.get(`${this.baseURL}/admin/usuarios`);
            
            console.log('✅ [UsuarioService] Usuarios obtenidos exitosamente:', response.data);
            
            // Ajustar la respuesta según la estructura de tu backend
            if (response.data && response.data.usuarios) {
                return response.data.usuarios;
            } else if (Array.isArray(response.data)) {
                return response.data;
            } else {
                console.warn('⚠️ Estructura de datos inesperada:', response.data);
                return response.data || [];
            }
            
        } catch (error) {
            console.error('❌ [UsuarioService] Error obteniendo usuarios:', error);
            
            let errorMessage = 'Error al obtener usuarios';
            
            if (error.response) {
                if (error.response.status === 401) {
                    errorMessage = 'No autorizado. Inicia sesión nuevamente.';
                } else if (error.response.status === 403) {
                    errorMessage = 'Acceso denegado. No tienes permisos de administrador.';
                } else if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            }
            
            throw new Error(errorMessage);
        }
    }

    // Obtener estadísticas de usuarios
    async obtenerEstadisticas() {
        try {
            const response = await api.get(`${this.baseURL}/admin/usuarios/estadisticas`);
            return response.data;
        } catch (error) {
            console.error('❌ Error obteniendo estadísticas:', error);
            throw new Error(error.response?.data?.message || 'Error obteniendo estadísticas');
        }
    }

    // Eliminar usuario
    async eliminarUsuario(id) {
        try {
            console.log(`🔵 [UsuarioService] Eliminando usuario ID: ${id}`);
            
            const response = await api.delete(`${this.baseURL}/admin/usuarios/${id}`);
            
            console.log(`✅ [UsuarioService] Usuario ${id} eliminado exitosamente`);
            return response.data;
            
        } catch (error) {
            console.error(`❌ [UsuarioService] Error eliminando usuario ${id}:`, error);
            
            let errorMessage = 'Error al eliminar usuario';
            
            if (error.response) {
                if (error.response.status === 403) {
                    errorMessage = 'No tienes permisos para eliminar usuarios';
                } else if (error.response.status === 404) {
                    errorMessage = 'Usuario no encontrado';
                } else if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            }
            
            throw new Error(errorMessage);
        }
    }

    // Cambiar estado de usuario
    async cambiarEstadoUsuario(id, nuevoEstado) {
        try {
            console.log(`🔵 [UsuarioService] Cambiando estado usuario ${id} a ${nuevoEstado}`);
            
            const response = await api.patch(
                `${this.baseURL}/admin/usuarios/${id}/estado`,
                { estado: nuevoEstado }
            );
            
            console.log(`✅ [UsuarioService] Estado cambiado exitosamente`);
            return response.data;
            
        } catch (error) {
            console.error(`❌ [UsuarioService] Error cambiando estado usuario ${id}:`, error);
            
            let errorMessage = 'Error al cambiar estado';
            
            if (error.response) {
                if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            }
            
            throw new Error(errorMessage);
        }
    }

    // Cambiar rol de usuario
    async cambiarRolUsuario(id, nuevoRol) {
        try {
            console.log(`🔵 [UsuarioService] Cambiando rol usuario ${id} a ${nuevoRol}`);
            
            const response = await api.patch(
                `${this.baseURL}/admin/usuarios/${id}/rol`,
                { rol: nuevoRol }
            );
            
            console.log(`✅ [UsuarioService] Rol cambiado exitosamente`);
            return response.data;
            
        } catch (error) {
            console.error(`❌ [UsuarioService] Error cambiando rol usuario ${id}:`, error);
            
            let errorMessage = 'Error al cambiar rol';
            
            if (error.response) {
                if (error.response.data) {
                    errorMessage = error.response.data.message || `Error ${error.response.status}`;
                }
            }
            
            throw new Error(errorMessage);
        }
    }

    // Obtener usuario por ID
    async obtenerUsuarioPorId(id) {
        try {
            const response = await api.get(`${this.baseURL}/admin/usuarios/${id}`);
            return response.data;
        } catch (error) {
            console.error(`❌ Error obteniendo usuario ${id}:`, error);
            throw new Error(error.response?.data?.message || 'Error obteniendo usuario');
        }
    }

    // Crear nuevo usuario
    async crearUsuario(usuarioData) {
        try {
            const response = await api.post(`${this.baseURL}/admin/usuarios`, usuarioData);
            return response.data;
        } catch (error) {
            console.error('❌ Error creando usuario:', error);
            throw new Error(error.response?.data?.message || 'Error creando usuario');
        }
    }

    // Actualizar usuario
    async actualizarUsuario(id, usuarioData) {
        try {
            const response = await api.put(`${this.baseURL}/admin/usuarios/${id}`, usuarioData);
            return response.data;
        } catch (error) {
            console.error(`❌ Error actualizando usuario ${id}:`, error);
            throw new Error(error.response?.data?.message || 'Error actualizando usuario');
        }
    }
}

// Crear instancia única
export const usuarioService = new UsuarioService();