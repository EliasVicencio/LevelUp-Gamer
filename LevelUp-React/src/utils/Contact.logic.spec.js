import './Contact.logic';

describe('ContactLogic', () => {

    describe('isEmail', () => {

        test('acepta un correo electrónico válido', () => {
            expect(
                window.ContactLogic.isEmail('test@example.com')
            ).toBe(true);
        });

        test('rechaza un correo sin arroba', () => {
            expect(
                window.ContactLogic.isEmail('usuarioexample.com')
            ).toBe(false);
        });

        test('rechaza valores que no son strings', () => {
            expect(window.ContactLogic.isEmail(null)).toBe(false);
            expect(window.ContactLogic.isEmail(undefined)).toBe(false);
            expect(window.ContactLogic.isEmail(123)).toBe(false);
        });

    });

    describe('isPhone', () => {

        test('acepta un teléfono válido', () => {
            expect(
                window.ContactLogic.isPhone('+56912345678')
            ).toBe(true);
        });

        test('acepta un teléfono vacío porque es opcional', () => {
            expect(window.ContactLogic.isPhone('')).toBe(true);
        });

        test('rechaza teléfonos que contienen letras', () => {
            expect(
                window.ContactLogic.isPhone('+56abc')
            ).toBe(false);
        });

    });

    describe('validate', () => {

        test('detecta campos obligatorios vacíos', () => {
            const values = {
                name: '',
                email: '',
                phone: '',
                message: ''
            };

            const result = window.ContactLogic.validate(values);

            expect(result.name).toBeDefined();
            expect(result.email).toBeDefined();
            expect(result.message).toBeDefined();
        });

        test('acepta datos correctamente completados', () => {
            const values = {
                name: 'Juan',
                email: 'juan@test.com',
                phone: '+56911111111',
                message: 'Consulta sobre un producto gamer.'
            };

            expect(
                window.ContactLogic.validate(values)
            ).toEqual({});
        });

        test('detecta un correo con formato incorrecto', () => {
            const values = {
                name: 'Ana',
                email: 'ana@',
                phone: '',
                message: 'Consulta sobre disponibilidad.'
            };

            const result = window.ContactLogic.validate(values);

            expect(result.email).toContain('Formato');
        });

    });

    describe('onSubmit - simulación antigua', () => {

        let consoleSpy;

        beforeEach(() => {
            consoleSpy = jest
                .spyOn(console, 'log')
                .mockImplementation(() => {});
        });

        afterEach(() => {
            consoleSpy.mockRestore();
        });

        test('devuelve éxito simulado con datos válidos', () => {
            const values = {
                name: 'Pedro',
                email: 'pedro@test.com',
                phone: '',
                message: 'Necesito información de un producto.'
            };

            const result = window.ContactLogic.onSubmit(values);

            expect(result.sent).toBe(true);
            expect(result.errors).toEqual({});

            expect(result.newValues).toEqual({
                name: '',
                email: '',
                phone: '',
                message: ''
            });
        });

        test('rechaza el envío con campos obligatorios vacíos', () => {
            const values = {
                name: '',
                email: '',
                phone: '',
                message: ''
            };

            const result = window.ContactLogic.onSubmit(values);

            expect(Object.keys(result.errors).length)
                .toBeGreaterThan(0);

            expect(result.sent).toBe(false);
        });

        test('conserva los valores originales cuando existen errores', () => {
            const values = {
                name: '',
                email: 'mal',
                phone: 'abc',
                message: ''
            };

            const result = window.ContactLogic.onSubmit(values);

            expect(result.newValues).toEqual(values);
            expect(result.sent).toBe(false);
            expect(result.errors.name).toBeDefined();
            expect(result.errors.email).toBeDefined();
            expect(result.errors.phone).toBeDefined();
            expect(result.errors.message).toBeDefined();
        });

    });

});