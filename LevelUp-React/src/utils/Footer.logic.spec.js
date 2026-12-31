import './Footer.logic';

describe('FooterLogic', () => {

    describe('getCurrentYear', () => {

        test('devuelve el año actual', () => {
            const result = window.FooterLogic.getCurrentYear();

            expect(result).toBe(new Date().getFullYear());
        });

        test('devuelve un número válido', () => {
            const result = window.FooterLogic.getCurrentYear();

            expect(typeof result).toBe('number');
        });

        test('devuelve un año entero', () => {
            const result = window.FooterLogic.getCurrentYear();

            expect(Number.isInteger(result)).toBe(true);
        });

    });

    describe('getContactEmail', () => {

        test('devuelve el correo de contacto correcto', () => {
            const result = window.FooterLogic.getContactEmail();

            expect(result).toBe('info@levelupgamer.com');
        });

        test('devuelve un correo con formato válido', () => {
            const result = window.FooterLogic.getContactEmail();

            expect(result).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        });

        test('no devuelve un correo vacío', () => {
            const result = window.FooterLogic.getContactEmail();

            expect(result.length).toBeGreaterThan(0);
        });

    });

    describe('getSocialNetworks', () => {

        test('devuelve un array', () => {
            const result = window.FooterLogic.getSocialNetworks();

            expect(Array.isArray(result)).toBe(true);
        });

        test('incluye Facebook', () => {
            const result = window.FooterLogic.getSocialNetworks();

            expect(result).toContain('Facebook');
        });

        test('devuelve las redes sociales configuradas', () => {
            const result = window.FooterLogic.getSocialNetworks();

            expect(result).toEqual([
                'Facebook',
                'Twitter',
                'Instagram'
            ]);
        });

    });

});