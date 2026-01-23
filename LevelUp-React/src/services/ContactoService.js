import axios from "axios";

const API_BASE = "http://localhost:8080/api";

/**
 * Servicio para gestión de contactos
 */
export const contactoService = {
  // Enviar mensaje de contacto
  enviarMensaje: async (contactoData) => {
    try {
      const response = await axios.post(`${API_BASE}/contacto`, contactoData);
      return response.data;
    } catch (error) {
      console.error('Error sending contact message:', error);
      throw new Error(error.response?.data || 'Error enviando mensaje');
    }
  },

  // Obtener todos los mensajes (Admin)
  getAllMensajes: async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_BASE}/contacto`, {
        headers: {
          'Authorization': token
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching contact messages:', error);
      throw new Error(error.response?.data || 'Error obteniendo mensajes');
    }
  },

  // Obtener mensajes pendientes (Admin)
  getMensajesPendientes: async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_BASE}/contacto/pendientes`, {
        headers: {
          'Authorization': token
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching pending messages:', error);
      throw new Error(error.response?.data || 'Error obteniendo mensajes pendientes');
    }
  },

  // Marcar mensaje como leído (Admin)
  marcarComoLeido: async (id) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.put(`${API_BASE}/contacto/${id}/leido`, {}, {
        headers: {
          'Authorization': token
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error marking message as read:', error);
      throw new Error(error.response?.data || 'Error marcando mensaje como leído');
    }
  },

  // Marcar mensaje como respondido (Admin)
  marcarComoRespondido: async (id) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.put(`${API_BASE}/contacto/${id}/respondido`, {}, {
        headers: {
          'Authorization': token
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error marking message as answered:', error);
      throw new Error(error.response?.data || 'Error marcando mensaje como respondido');
    }
  },

  // Eliminar mensaje (Admin)
  deleteMensaje: async (id) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(`${API_BASE}/contacto/${id}`, {
        headers: {
          'Authorization': token
        }
      });
    } catch (error) {
      console.error('Error deleting message:', error);
      throw new Error(error.response?.data || 'Error eliminando mensaje');
    }
  },

  // Obtener estadísticas (Admin)
  getEstadisticas: async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(`${API_BASE}/contacto/estadisticas`, {
        headers: {
          'Authorization': token
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching contact statistics:', error);
      throw new Error(error.response?.data || 'Error obteniendo estadísticas');
    }
  }
};