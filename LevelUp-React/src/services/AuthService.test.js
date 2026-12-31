import axios from 'axios';
import { authService, api } from './AuthService';

jest.mock('axios', () => ({
    create: jest.fn(() => ({
        post: jest.fn(),
        get: jest.fn(),
        interceptors: {
            request: {
                use: jest.fn()
            },
            response: {
                use: jest.fn()
            }
        }
    }))
}));

const client = {
    id: 1,
    nombre: 'Cliente QA',
    email: 'cliente@example.com',
    rol: 'CLIENTE'
};

const admin = {
    id: 2,
    nombre: 'Administrador QA',
    email: 'admin@example.com',
    rol: 'ROLE_ADMIN'
};

const registration = {
    nombre: ' Cliente QA ',
    email: 'CLIENTE@example.com',
    password: 'password123',
    confirmPassword: 'password123'
};

describe('AuthService - LevelUp Gamer 2.0', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        api.post.mockReset();
        api.get.mockReset();
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
    });

    // INICIO DE SESIÓN

    test('inicia sesión utilizando el endpoint correcto', async () => {
        api.post.mockResolvedValue({
            data: {
                token: 'token-qa',
                user: client
            }
        });

        const credentials = {
            email: client.email,
            password: 'password123'
        };

        const result = await authService.login(credentials);

        expect(api.post).toHaveBeenCalledWith(
            '/api/auth/login',
            credentials
        );

        expect(result.user.rol).toBe('cliente');
        expect(result.token).toBe('token-qa');
    });

    test('persiste correctamente la sesión', () => {
        authService.saveSession({
            token: 'token-qa',
            user: client
        });

        expect(localStorage.getItem('token'))
            .toBe('token-qa');

        expect(
            JSON.parse(localStorage.getItem('user'))
        ).toEqual({
            ...client,
            rol: 'cliente'
        });
    });

    test('rechaza respuestas de autenticación incompletas', () => {
        expect(() =>
            authService.saveSession({
                user: client
            })
        ).toThrow('Respuesta de autenticación incompleta');

        expect(localStorage.getItem('token')).toBeNull();
    });

    test('rechaza respuestas explícitamente fallidas', () => {
        expect(() =>
            authService.saveSession({
                success: false,
                message: 'Acceso rechazado'
            })
        ).toThrow('Acceso rechazado');
    });

    test('maneja credenciales incorrectas', async () => {
        api.post.mockRejectedValue({
            response: {
                status: 401
            }
        });

        await expect(
            authService.login({
                email: client.email,
                password: 'incorrecta'
            })
        ).rejects.toThrow('Credenciales incorrectas');

        expect(localStorage.getItem('token')).toBeNull();
    });

    // ADMINISTRACIÓN

    test('inicia sesión mediante el endpoint administrativo', async () => {
        api.post.mockResolvedValue({
            data: {
                token: 'token-admin-qa',
                user: admin
            }
        });

        const result = await authService.adminLogin(
            admin.email,
            'password123'
        );

        expect(api.post).toHaveBeenCalledWith(
            '/api/admin/auth/login',
            {
                email: admin.email,
                password: 'password123'
            }
        );

        expect(result.user.rol).toBe('admin');
        expect(authService.isAdmin()).toBe(true);
    });

    test('rechaza clientes en el acceso administrativo', async () => {
        api.post.mockResolvedValue({
            data: {
                token: 'token-cliente',
                user: client
            }
        });

        await expect(
            authService.adminLogin(
                client.email,
                'password123'
            )
        ).rejects.toThrow(
            'El usuario no tiene permisos de administrador'
        );

        expect(localStorage.getItem('token')).toBeNull();
        expect(authService.isAdmin()).toBe(false);
    });

    test('limpia datos administrativos de sesiones anteriores', () => {
        localStorage.setItem('adminToken', 'token-antiguo');
        localStorage.setItem('adminEmail', admin.email);
        localStorage.setItem('isAdmin', 'true');

        authService.saveSession({
            token: 'token-cliente',
            user: client
        });

        expect(localStorage.getItem('adminToken')).toBeNull();
        expect(localStorage.getItem('adminEmail')).toBeNull();
        expect(localStorage.getItem('isAdmin')).toBeNull();
        expect(authService.isAdmin()).toBe(false);
    });

    // REGISTRO

    test('normaliza los datos enviados durante el registro', async () => {
        api.post.mockResolvedValue({
            data: {
                token: 'token-registro',
                user: client
            }
        });

        await authService.register(registration);

        expect(api.post).toHaveBeenCalledWith(
            '/api/auth/register',
            {
                nombre: 'Cliente QA',
                email: 'cliente@example.com',
                password: 'password123',
                confirmPassword: 'password123',
                telefono: null,
                direccion: null,
                fechaNacimiento: null
            }
        );
    });

    test('rechaza registros con campos obligatorios vacíos', async () => {
        await expect(
            authService.register({
                ...registration,
                nombre: ''
            })
        ).rejects.toThrow(
            'Todos los campos obligatorios deben estar completos'
        );

        expect(api.post).not.toHaveBeenCalled();
    });

    test('rechaza contraseñas que no coinciden', async () => {
        await expect(
            authService.register({
                ...registration,
                confirmPassword: 'diferente'
            })
        ).rejects.toThrow('Las contraseñas no coinciden');

        expect(api.post).not.toHaveBeenCalled();
    });

    test('maneja registros duplicados', async () => {
        api.post.mockRejectedValue({
            response: {
                status: 409
            }
        });

        await expect(
            authService.register(registration)
        ).rejects.toThrow('El registro ya existe');
    });

    // GESTIÓN DE SESIÓN

    test('recupera y normaliza el usuario almacenado', () => {
        localStorage.setItem(
            'user',
            JSON.stringify(admin)
        );

        expect(authService.getCurrentUser()).toEqual({
            ...admin,
            rol: 'admin'
        });
    });

    test('maneja datos de usuario corruptos', () => {
        localStorage.setItem('user', 'json-invalido');

        expect(authService.getCurrentUser()).toBeNull();
        expect(authService.isAuthenticated()).toBe(false);
    });

    test('requiere usuario y token para reconocer una sesión local', () => {
        expect(authService.isAuthenticated()).toBe(false);

        localStorage.setItem('token', 'token-qa');

        expect(authService.isAuthenticated()).toBe(false);

        localStorage.setItem(
            'user',
            JSON.stringify(client)
        );

        expect(authService.isAuthenticated()).toBe(true);
    });

    test('elimina los datos de autenticación al cerrar sesión', () => {
        authService.saveSession({
            token: 'token-admin',
            user: admin
        });

        localStorage.setItem('isAdmin', 'true');

        authService.logout();

        [
            'token',
            'user',
            'adminToken',
            'adminEmail',
            'isAdmin'
        ].forEach(key => {
            expect(localStorage.getItem(key)).toBeNull();
        });

        expect(authService.isAuthenticated()).toBe(false);
        expect(authService.isAdmin()).toBe(false);
    });

    // VERIFICACIÓN DEL TOKEN

    test('no verifica tokens inexistentes', async () => {
        expect(await authService.verifyToken()).toBe(false);
        expect(api.get).not.toHaveBeenCalled();
    });

    test('reconoce una respuesta de verificación válida', async () => {
        localStorage.setItem('token', 'token-qa');

        api.get.mockResolvedValue({
            data: {
                valid: true
            }
        });

        expect(await authService.verifyToken()).toBe(true);

        expect(api.get).toHaveBeenCalledWith(
            '/api/auth/verify'
        );
    });

    test('rechaza una respuesta de verificación inválida', async () => {
        localStorage.setItem('token', 'token-qa');

        api.get.mockResolvedValue({
            data: {
                valid: false
            }
        });

        expect(await authService.verifyToken()).toBe(false);
    });

    test('maneja errores durante la verificación', async () => {
        localStorage.setItem('token', 'token-qa');

        api.get.mockRejectedValue(
            new Error('Token expirado')
        );

        expect(await authService.verifyToken()).toBe(false);
    });

    // MANEJO DE ERRORES

    test('maneja errores de conexión', async () => {
        api.post.mockRejectedValue({
            code: 'ERR_NETWORK'
        });

        await expect(
            authService.login({})
        ).rejects.toThrow(
            'No se puede conectar al servidor.'
        );
    });

    test('maneja tiempos de espera agotados', async () => {
        api.post.mockRejectedValue({
            code: 'ECONNABORTED'
        });

        await expect(
            authService.login({})
        ).rejects.toThrow(
            'La solicitud tardó demasiado'
        );
    });

    test('maneja errores de permisos', async () => {
        api.post.mockRejectedValue({
            response: {
                status: 403
            }
        });

        await expect(
            authService.login({})
        ).rejects.toThrow(
            'No tienes permisos para realizar esta acción'
        );
    });

});