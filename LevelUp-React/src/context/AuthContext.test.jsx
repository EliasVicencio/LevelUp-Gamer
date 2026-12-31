import React from 'react';

import {
    renderHook,
    act,
    waitFor
} from '@testing-library/react';

import {
    AuthProvider,
    useAuth
} from './AuthContext';

import { authService } from '../services/AuthService';

jest.mock('../services/AuthService', () => ({
    authService: {
        getCurrentUser: jest.fn(),
        login: jest.fn(),
        adminLogin: jest.fn(),
        register: jest.fn(),
        logout: jest.fn(),
        isAuthenticated: jest.fn(),
        isAdmin: jest.fn()
    }
}));

const client = {
    id: 1,
    nombre: 'Cliente QA',
    email: 'cliente@example.com',
    rol: 'cliente'
};

const admin = {
    id: 2,
    nombre: 'Administrador QA',
    email: 'admin@example.com',
    rol: 'admin'
};

const wrapper = ({ children }) => (
    <AuthProvider>
        {children}
    </AuthProvider>
);

const setup = () => renderHook(
    () => useAuth(),
    { wrapper }
);

describe('AuthContext - LevelUp Gamer 2.0', () => {

    beforeEach(() => {
        jest.resetAllMocks();
        localStorage.clear();

        authService.getCurrentUser.mockReturnValue(null);
        authService.isAuthenticated.mockReturnValue(false);
        authService.isAdmin.mockReturnValue(false);
    });

    afterEach(() => {
        localStorage.clear();
        jest.restoreAllMocks();
    });

    test('inicia sin usuario cuando no existe sesión', async () => {
        const { result } = setup();

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.user).toBeNull();

        expect(result.current.isAuthenticated())
            .toBe(false);
    });

    test('recupera un usuario desde el servicio de autenticación', async () => {
        authService.getCurrentUser.mockReturnValue(client);

        const { result } = setup();

        await waitFor(() => {
            expect(result.current.user).toEqual(client);
        });

        expect(result.current.loading).toBe(false);
    });

    test('inicia sesión correctamente como cliente', async () => {
        const response = {
            token: 'token-simulado',
            user: client
        };

        authService.login.mockResolvedValue(response);

        const { result } = setup();

        let loginResult;

        await act(async () => {
            loginResult = await result.current.login(
                client.email,
                'password123'
            );
        });

        expect(loginResult).toEqual({
            success: true,
            data: response
        });

        expect(result.current.user).toEqual(client);

        expect(authService.login).toHaveBeenCalledWith({
            email: client.email,
            password: 'password123'
        });
    });

    test('maneja errores de inicio de sesión', async () => {
        authService.login.mockRejectedValue(
            new Error('Credenciales incorrectas')
        );

        const { result } = setup();

        let loginResult;

        await act(async () => {
            loginResult = await result.current.login(
                client.email,
                'incorrecta'
            );
        });

        expect(loginResult).toEqual({
            success: false,
            error: 'Credenciales incorrectas'
        });

        expect(result.current.user).toBeNull();
    });

    test('inicia sesión mediante el acceso administrativo', async () => {
        const response = {
            token: 'token-admin-simulado',
            user: admin
        };

        authService.adminLogin.mockResolvedValue(response);

        const { result } = setup();

        let loginResult;

        await act(async () => {
            loginResult = await result.current.adminLogin(
                admin.email,
                'password123'
            );
        });

        expect(loginResult.success).toBe(true);
        expect(result.current.user).toEqual(admin);

        expect(authService.adminLogin)
            .toHaveBeenCalledWith(
                admin.email,
                'password123'
            );
    });

    test('maneja accesos administrativos rechazados', async () => {
        authService.adminLogin.mockRejectedValue(
            new Error('No tienes permisos')
        );

        const { result } = setup();

        let loginResult;

        await act(async () => {
            loginResult = await result.current.adminLogin(
                client.email,
                'password123'
            );
        });

        expect(loginResult.success).toBe(false);
        expect(loginResult.error).toBe('No tienes permisos');
        expect(result.current.user).toBeNull();
    });

    test('registra correctamente un usuario', async () => {
        const registration = {
            nombre: client.nombre,
            email: client.email,
            password: 'password123',
            confirmPassword: 'password123'
        };

        authService.register.mockResolvedValue({
            token: 'token-registro-simulado',
            user: client
        });

        const { result } = setup();

        let registrationResult;

        await act(async () => {
            registrationResult = await result.current.register(
                registration
            );
        });

        expect(registrationResult.success).toBe(true);
        expect(result.current.user).toEqual(client);

        expect(authService.register)
            .toHaveBeenCalledWith(registration);
    });

    test('maneja errores durante el registro', async () => {
        authService.register.mockRejectedValue(
            new Error('El registro ya existe')
        );

        const { result } = setup();

        let registrationResult;

        await act(async () => {
            registrationResult = await result.current.register({
                email: client.email
            });
        });

        expect(registrationResult).toEqual({
            success: false,
            error: 'El registro ya existe'
        });

        expect(result.current.user).toBeNull();
    });

    test('cierra sesión y elimina el usuario del contexto', () => {
        authService.getCurrentUser.mockReturnValue(client);

        const { result } = setup();

        expect(result.current.user).toEqual(client);

        act(() => {
            result.current.logout();
        });

        expect(authService.logout).toHaveBeenCalledTimes(1);
        expect(result.current.user).toBeNull();
    });

    test('actualiza el usuario y persiste los cambios localmente', () => {
        authService.getCurrentUser.mockReturnValue(client);

        const { result } = setup();

        const updatedUser = {
            ...client,
            nombre: 'Cliente actualizado'
        };

        act(() => {
            result.current.updateUser(updatedUser);
        });

        expect(result.current.user).toEqual(updatedUser);

        expect(
            JSON.parse(localStorage.getItem('user'))
        ).toEqual(updatedUser);
    });

});