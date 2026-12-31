import './Registro.logic';

describe('RegistroLogic - lógica antigua', () => {

    const logic = window.RegistroLogic;

    describe('handleChange', () => {

        test('actualiza correctamente el campo indicado', () => {
            const result = logic.handleChange(
                { nombre: 'Juan' },
                'email',
                'test@example.com'
            );

            expect(result.email).toBe('test@example.com');
            expect(result.nombre).toBe('Juan');
        });

        test('retorna un objeto vacío si el estado es nulo', () => {
            expect(
                logic.handleChange(
                    null,
                    'email',
                    'test@example.com'
                )
            ).toEqual({});
        });

        test('mantiene intactos los demás campos', () => {
            const previous = {
                nombre: 'Juan',
                email: 'test@example.com'
            };

            const result = logic.handleChange(
                previous,
                'nombre',
                'Pedro'
            );

            expect(result.nombre).toBe('Pedro');
            expect(result.email).toBe(previous.email);
            expect(previous.nombre).toBe('Juan');
        });

    });

    describe('validateForm', () => {

        test('acepta contraseñas válidas y coincidentes', () => {
            const result = logic.validateForm({
                password: 'abcdef',
                confirmPassword: 'abcdef'
            });

            expect(result.valid).toBe(true);
            expect(result.error).toBe('');
        });

        test('rechaza contraseñas que no coinciden', () => {
            const result = logic.validateForm({
                password: 'abc123',
                confirmPassword: 'abc456'
            });

            expect(result.valid).toBe(false);
            expect(result.error).toContain('no coinciden');
        });

        test('rechaza contraseñas demasiado cortas', () => {
            const result = logic.validateForm({
                password: 'abc',
                confirmPassword: 'abc'
            });

            expect(result.valid).toBe(false);
            expect(result.error).toContain('6 caracteres');
        });

    });

    describe('registerUser - simulación antigua', () => {

        test('genera un usuario simulado con datos válidos', async () => {
            const user = await logic.registerUser({
                nombre: 'Luis',
                email: 'luis@example.com',
                telefono: '123456789',
                direccion: 'Dirección de prueba'
            });

            expect(user.email).toBe('luis@example.com');
            expect(user.id).toBeDefined();

            expect(user.fechaRegistro)
                .toMatch(/^\d{4}-\d{2}-\d{2}$/);

            expect(user).not.toHaveProperty('password');
        });

        test('permite omitir campos opcionales', async () => {
            const user = await logic.registerUser({
                nombre: 'Ana',
                email: 'ana@example.com'
            });

            expect(user.nombre).toBe('Ana');
            expect(user.email).toBe('ana@example.com');
        });

        test('retorna una promesa que resuelve correctamente', async () => {
            const promise = logic.registerUser({});

            expect(promise).toBeInstanceOf(Promise);

            await expect(promise).resolves.toEqual(
                expect.objectContaining({
                    id: expect.any(Number)
                })
            );
        });

    });

    describe('handleSubmit', () => {

        test('retorna éxito cuando el registro es válido', async () => {
            const data = {
                password: 'abcdef',
                confirmPassword: 'abcdef'
            };

            const user = {
                nombre: 'Nuevo usuario'
            };

            const register = jest.fn()
                .mockResolvedValue(user);

            const result = await logic.handleSubmit(
                data,
                register
            );

            expect(result.success).toBe(true);
            expect(result.user).toEqual(user);
            expect(register).toHaveBeenCalledWith(data);
        });

        test('rechaza contraseñas diferentes sin ejecutar el registro', async () => {
            const register = jest.fn();

            const result = await logic.handleSubmit(
                {
                    password: 'abcdef',
                    confirmPassword: '123456'
                },
                register
            );

            expect(result.success).toBe(false);
            expect(result.error).toContain('no coinciden');
            expect(register).not.toHaveBeenCalled();
        });

        test('captura excepciones durante el registro', async () => {
            const register = jest.fn()
                .mockRejectedValue(new Error('Falla simulada'));

            const result = await logic.handleSubmit(
                {
                    password: 'abcdef',
                    confirmPassword: 'abcdef'
                },
                register
            );

            expect(result.success).toBe(false);

            expect(result.error)
                .toContain('Error en el registro');
        });

    });

});