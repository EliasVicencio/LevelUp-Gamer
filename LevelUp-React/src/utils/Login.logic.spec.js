import './Login.logic';

describe('LoginLogic - lógica antigua', () => {

    const logic = window.LoginLogic;

    describe('handleChange', () => {

        test('actualiza correctamente el campo indicado', () => {
            const previous = {
                email: '',
                password: ''
            };

            const result = logic.handleChange(
                previous,
                'email',
                'test@example.com'
            );

            expect(result.email).toBe('test@example.com');
            expect(result.password).toBe('');
            expect(previous.email).toBe('');
        });

        test('retorna un estado vacío si el anterior es inválido', () => {
            expect(
                logic.handleChange(null, 'email', 'test')
            ).toEqual({
                email: '',
                password: ''
            });
        });

        test('conserva el estado si no se proporciona un campo', () => {
            const previous = {
                email: 'test@example.com',
                password: '123'
            };

            expect(
                logic.handleChange(previous, '', 'nuevo')
            ).toEqual(previous);
        });

    });

    describe('authenticateUser - simulación antigua', () => {

        test('retorna un usuario con credenciales simuladas válidas', async () => {
            const result = await logic.authenticateUser(
                'usuario@ejemplo.com',
                'password123'
            );

            expect(result).not.toBeNull();
            expect(result.email).toBe('usuario@ejemplo.com');
            expect(result).not.toHaveProperty('password');
        });

        test('rechaza credenciales incorrectas', async () => {
            const result = await logic.authenticateUser(
                'fake@example.com',
                'incorrecta'
            );

            expect(result).toBeNull();
        });

        test('rechaza credenciales vacías', async () => {
            expect(
                await logic.authenticateUser('', '')
            ).toBeNull();
        });

    });

    describe('handleSubmit', () => {

        test('retorna éxito cuando la autenticación es válida', async () => {
            const form = {
                email: 'test@example.com',
                password: 'password123'
            };

            const user = {
                id: 1,
                email: form.email
            };

            const authenticate = jest.fn()
                .mockResolvedValue(user);

            const result = await logic.handleSubmit(
                form,
                authenticate
            );

            expect(result.success).toBe(true);
            expect(result.user).toEqual(user);

            expect(authenticate).toHaveBeenCalledWith(
                form.email,
                form.password
            );
        });

        test('rechaza formularios con campos vacíos', async () => {
            const authenticate = jest.fn();

            const result = await logic.handleSubmit(
                {
                    email: '',
                    password: ''
                },
                authenticate
            );

            expect(result.success).toBe(false);

            expect(result.error)
                .toContain('completa todos los campos');

            expect(authenticate).not.toHaveBeenCalled();
        });

        test('retorna error si la autenticación falla', async () => {
            const authenticate = jest.fn()
                .mockResolvedValue(null);

            const result = await logic.handleSubmit(
                {
                    email: 'wrong@example.com',
                    password: 'incorrecta'
                },
                authenticate
            );

            expect(result.success).toBe(false);

            expect(result.error)
                .toContain('Credenciales incorrectas');
        });

    });

});