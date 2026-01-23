import axios from "axios";

const API_BASE = "http://localhost:8080/api";

/**
 * Servicio para funcionalidades de administración
 */
export const adminService = {
  // Login de administrador
  adminLogin: async (email, password) => {
    try {
      const response = await axios.post(`${API_BASE}/admin/auth/login`, {
        email,
        password
      });
      
      if (response.data.token) {
        localStorage.setItem('adminToken', response.data.token);
        localStorage.setItem('adminEmail', email);
      }
      
      return response.data;
    } catch (error) {
      console.error('Error during admin login:', error);
      throw new Error(error.response?.data || 'Error durante el login de administrador');
    }
  },

  // Verificar si es administrador
  isAdmin: () => {
    return !!localStorage.getItem('adminToken');
  },

  // Gestión de usuarios (Admin)
  usuarios: {
    getAll: async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.get(`${API_BASE}/admin/usuarios`, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching users:', error);
        throw new Error(error.response?.data || 'Error obteniendo usuarios');
      }
    },

    getById: async (id) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.get(`${API_BASE}/admin/usuarios/${id}`, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching user:', error);
        throw new Error(error.response?.data || 'Error obteniendo usuario');
      }
    },

    create: async (userData) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.post(`${API_BASE}/admin/usuarios`, userData, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error creating user:', error);
        throw new Error(error.response?.data || 'Error creando usuario');
      }
    },

    update: async (id, userData) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.put(`${API_BASE}/admin/usuarios/${id}`, userData, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error updating user:', error);
        throw new Error(error.response?.data || 'Error actualizando usuario');
      }
    },

    delete: async (id) => {
      try {
        const token = localStorage.getItem('adminToken');
        await axios.delete(`${API_BASE}/admin/usuarios/${id}`, {
          headers: {
            'Authorization': token
          }
        });
      } catch (error) {
        console.error('Error deleting user:', error);
        throw new Error(error.response?.data || 'Error eliminando usuario');
      }
    },

    changeStatus: async (id, estado) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.patch(`${API_BASE}/admin/usuarios/${id}/estado`, 
          { estado }, {
            headers: {
              'Authorization': token
            }
          });
        return response.data;
      } catch (error) {
        console.error('Error changing user status:', error);
        throw new Error(error.response?.data || 'Error cambiando estado de usuario');
      }
    },

    changeRole: async (id, rol) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.patch(`${API_BASE}/admin/usuarios/${id}/rol`, 
          { rol }, {
            headers: {
              'Authorization': token
            }
          });
        return response.data;
      } catch (error) {
        console.error('Error changing user role:', error);
        throw new Error(error.response?.data || 'Error cambiando rol de usuario');
      }
    },

    getStats: async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.get(`${API_BASE}/admin/usuarios/estadisticas`, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error fetching user stats:', error);
        throw new Error(error.response?.data || 'Error obteniendo estadísticas');
      }
    }
  },

  // Gestión de productos (Admin)
  productos: {
    getAll: async () => {
      try {
        const response = await axios.get(`${API_BASE}/productos`);
        return response.data;
      } catch (error) {
        console.error('Error fetching products:', error);
        throw new Error(error.response?.data || 'Error obteniendo productos');
      }
    },

    create: async (producto) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.post(`${API_BASE}/productos`, producto, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error creating product:', error);
        throw new Error(error.response?.data || 'Error creando producto');
      }
    },

    update: async (id, producto) => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await axios.put(`${API_BASE}/productos/${id}`, producto, {
          headers: {
            'Authorization': token
          }
        });
        return response.data;
      } catch (error) {
        console.error('Error updating product:', error);
        throw new Error(error.response?.data || 'Error actualizando producto');
      }
    },

    delete: async (id) => {
      try {
        const token = localStorage.getItem('adminToken');
        await axios.delete(`${API_BASE}/productos/${id}`, {
          headers: {
            'Authorization': token
          }
        });
      } catch (error) {
        console.error('Error deleting product:', error);
        throw new Error(error.response?.data || 'Error eliminando producto');
      }
    }
  }
};