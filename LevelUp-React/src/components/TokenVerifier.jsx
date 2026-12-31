
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/AuthService';
import { API_BASE } from '../config/api';

const VERIFY_INTERVAL = 5 * 60 * 1000;

export default function TokenVerifier({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const logoutRef = useRef(logout);

    // Mantener la referencia actualizada sin reiniciar
    // la verificación en cada render.
    useEffect(() => {
        logoutRef.current = logout;
    }, [logout]);

    const token = authService.getAuthToken();

    const userIdentity = user?.id ?? user?.email ?? null;

    useEffect(() => {
        if (!userIdentity || !token) {
            return;
        }

        let active = true;
        let verifying = false;
        let controller = null;

        const verifyToken = async () => {
            if (!active || verifying) {
                return;
            }

            // No verificar una sesión que ya fue reemplazada.
            if (authService.getAuthToken() !== token) {
                return;
            }

            verifying = true;
            controller = new AbortController();

            try {
                const response = await fetch(
                    `${API_BASE}/auth/verify`,
                    {
                        method: 'GET',
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: 'application/json'
                        },
                        cache: 'no-store',
                        signal: controller.signal
                    }
                );

                if (
                    !active ||
                    authService.getAuthToken() !== token
                ) {
                    return;
                }

                let invalidSession = response.status === 401;

                if (response.ok) {
                    const data = await response.json();

                    if (data.valid === false) {
                        invalidSession = true;
                    }
                }

                // Solo cerrar la sesión cuando el servidor
                // confirma que el token ya no es válido.
                if (
                    invalidSession &&
                    active &&
                    authService.getAuthToken() === token
                ) {
                    const loginPath = authService.isAdmin()
                        ? '/admin/login'
                        : '/login';

                    logoutRef.current();

                    navigate(loginPath, {
                        replace: true
                    });
                }

            } catch (error) {
                if (error.name !== 'AbortError') {
                    // Un error de conexión no implica
                    // que la sesión haya expirado.
                    console.warn(
                        'No fue posible verificar la sesión.'
                    );
                }

            } finally {
                verifying = false;
                controller = null;
            }
        };

        // Verificar al iniciar o cambiar de sesión.
        verifyToken();

        // Verificación periódica en segundo plano.
        const interval = setInterval(
            verifyToken,
            VERIFY_INTERVAL
        );

        return () => {
            active = false;

            clearInterval(interval);

            if (controller) {
                controller.abort();
            }
        };

    }, [userIdentity, token, navigate]);

    // Mantener la interfaz montada en todo momento.
    return children;
}
