// src/components/TokenVerifier.jsx (si no existe, créalo)
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../config/api';

export default function TokenVerifier({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false); // Cambiado a false inicial
  const navigate = useNavigate();

  useEffect(() => {
    const verifyToken = async () => {
      if (isAuthenticated() && user) {
        setIsVerifying(true);
        try {
          const token = localStorage.getItem('token');
          if (!token) {
            logout();
            return;
          }

          // Verificar token con el backend
          const response = await fetch(`${API_BASE}/auth/verify`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          if (!response.ok) {
            // Token inválido o expirado
            logout();
            navigate('/login');
          }
        } catch (error) {
          console.error('Error verificando token:', error);
          // Si hay error de red, mantener la sesión por ahora
        } finally {
          setIsVerifying(false);
        }
      }
    };

    verifyToken();

    // Verificar token periódicamente (cada 5 minutos)
    const interval = setInterval(verifyToken, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [user, isAuthenticated, logout, navigate]);

  if (isVerifying) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Verificando sesión...</span>
          </div>
          <p className="mt-3">Verificando tu sesión...</p>
        </div>
      </div>
    );
  }

  return children;
}