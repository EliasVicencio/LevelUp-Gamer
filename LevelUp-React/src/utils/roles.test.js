import {
    normalizeRole,
    isAdminRole
} from './roles';

describe('Roles - LevelUp Gamer 2.0', () => {

    describe('normalizeRole', () => {

        test('normaliza el rol ADMIN', () => {
            expect(normalizeRole('ADMIN')).toBe('admin');
        });

        test('elimina el prefijo ROLE_', () => {
            expect(normalizeRole('ROLE_ADMIN')).toBe('admin');
        });

        test('elimina espacios y normaliza mayúsculas', () => {
            expect(normalizeRole('  AdMiN  ')).toBe('admin');
        });

        test('convierte el rol USER en cliente', () => {
            expect(normalizeRole('USER')).toBe('cliente');
            expect(normalizeRole('ROLE_USER')).toBe('cliente');
        });

        test('normaliza correctamente el rol cliente', () => {
            expect(normalizeRole('CLIENTE')).toBe('cliente');
        });

        test('normaliza correctamente el rol moderador', () => {
            expect(normalizeRole('ROLE_MODERADOR'))
                .toBe('moderador');
        });

        test('maneja roles nulos o indefinidos', () => {
            expect(normalizeRole(null)).toBe('');
            expect(normalizeRole(undefined)).toBe('');
            expect(normalizeRole('')).toBe('');
        });

    });

    describe('isAdminRole', () => {

        test('reconoce las variantes válidas del rol administrador', () => {
            expect(isAdminRole('admin')).toBe(true);
            expect(isAdminRole('ADMIN')).toBe(true);
            expect(isAdminRole('ROLE_ADMIN')).toBe(true);
        });

        test('no concede privilegios administrativos a otros roles', () => {
            expect(isAdminRole('cliente')).toBe(false);
            expect(isAdminRole('USER')).toBe(false);
            expect(isAdminRole('moderador')).toBe(false);
        });

        test('rechaza roles inválidos o desconocidos', () => {
            expect(isAdminRole(null)).toBe(false);
            expect(isAdminRole(undefined)).toBe(false);
            expect(isAdminRole('superadmin')).toBe(false);
            expect(isAdminRole('')).toBe(false);
        });

    });

});