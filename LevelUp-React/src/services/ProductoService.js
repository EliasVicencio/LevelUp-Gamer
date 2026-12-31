import axios from 'axios';
import { API_BASE } from '../config/api';
import { authService } from './AuthService';

const API_URL = `${API_BASE}/productos`;

class ProductoService {
  async obtenerProductos() {
    try {
      const response = await axios.get(API_URL);
      return response.data;
    } catch (error) {
      console.error('Error al obtener productos:', error);
      throw error;
    }
  }

  async crearProducto(producto) {
    try {
      const token = authService.getAuthToken();
      const response = await axios.post(API_URL, producto, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error al crear producto:', error);
      throw error;
    }
  }

  async actualizarProducto(id, producto) {
    try {
      const token = authService.getAuthToken();
      const response = await axios.put(`${API_URL}/${id}`, producto, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error al actualizar producto:', error);
      throw error;
    }
  }

  async eliminarProducto(id) {
    try {
      const token = authService.getAuthToken();
      await axios.delete(`${API_URL}/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    } catch (error) {
      console.error('Error al eliminar producto:', error);
      throw error;
    }
  }
}

// Exporta la instancia con el nombre correcto
export const productoService = new ProductoService();