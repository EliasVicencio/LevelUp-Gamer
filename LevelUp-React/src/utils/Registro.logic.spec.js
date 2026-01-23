// src/utils/Registro.logic.spec.js
// ============================================================
// TESTS UNITARIOS para Registro.logic.js con Jasmine + Karma
// ============================================================

describe('RegistroLogic', function() {

    // ----------------------------------------
    // handleChange()
    // ----------------------------------------
    describe('handleChange', function() {
        it('✅ debe actualizar correctamente el campo indicado', function() {
            const prev = { nombre: 'Juan' };
            const res = window.RegistroLogic.handleChange(prev, 'email', 'test@correo.com');
            expect(res.email).toBe('test@correo.com');
        });

        it('⚠️ debe retornar un objeto vacío si prevState es nulo', function() {
            const res = window.RegistroLogic.handleChange(null, 'email', 'test@correo.com');
            expect(Object.keys(res).length).toBe(0);
        });

        it('⚙️ debe mantener los demás campos intactos', function() {
            const prev = { nombre: 'Juan', email: 'a@b.c' };
            const res = window.RegistroLogic.handleChange(prev, 'nombre', 'Pedro');
            expect(res.email).toBe('a@b.c');
        });
    });

    // ----------------------------------------
    // validateForm()
    // ----------------------------------------
    describe('validateForm', function() {
        it('✅ debe pasar si las contraseñas coinciden y son válidas', function() {
            const data = { password: 'abcdef', confirmPassword: 'abcdef' };
            const res = window.RegistroLogic.validateForm(data);
            expect(res.valid).toBeTrue();
        });

        it('⚠️ debe fallar si las contraseñas no coinciden', function() {
            const data = { password: 'abc123', confirmPassword: 'abc456' };
            const res = window.RegistroLogic.validateForm(data);
            expect(res.valid).toBeFalse();
            expect(res.error).toContain('no coinciden');
        });

        it('🚫 debe fallar si la contraseña es demasiado corta', function() {
            const data = { password: 'abc', confirmPassword: 'abc' };
            const res = window.RegistroLogic.validateForm(data);
            expect(res.valid).toBeFalse();
            expect(res.error).toContain('6 caracteres');
        });
    });

    // ----------------------------------------
    // registerUser()
    // ----------------------------------------
    describe('registerUser', function() {
        it('✅ debe crear un nuevo usuario con fecha y datos válidos', async function(done) {
            const data = { nombre: 'Luis', email: 'luis@mail.com', telefono: '123', direccion: 'Calle 1' };
            const user = await window.RegistroLogic.registerUser(data);
            expect(user.email).toBe('luis@mail.com');
            expect(user.id).toBeDefined();
            expect(user.fechaRegistro).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            done();
        });

        it('⚠️ debe seguir funcionando si faltan campos opcionales', async function(done) {
            const data = { nombre: 'Ana', email: 'ana@mail.com' };
            const user = await window.RegistroLogic.registerUser(data);
            expect(user.nombre).toBe('Ana');
            done();
        });

        it('🚫 debe ser una promesa', function() {
            const result = window.RegistroLogic.registerUser({});
            expect(result instanceof Promise).toBeTrue();
        });
    });

    // ----------------------------------------
    // handleSubmit()
    // ----------------------------------------
    describe('handleSubmit', function() {
        it('✅ debe retornar éxito si los datos son válidos', async function(done) {
            const data = { password: 'abcdef', confirmPassword: 'abcdef' };
            const result = await window.RegistroLogic.handleSubmit(data, async () => ({ nombre: 'Nuevo' }));
            expect(result.success).toBeTrue();
            done();
        });

        it('⚠️ debe retornar error si las contraseñas no coinciden', async function(done) {
            const data = { password: 'a', confirmPassword: 'b' };
            const result = await window.RegistroLogic.handleSubmit(data, async () => ({}));
            expect(result.success).toBeFalse();
            expect(result.error).toContain('no coinciden');
            done();
        });

        it('🚫 debe capturar excepciones del registro', async function(done) {
            const data = { password: 'abcdef', confirmPassword: 'abcdef' };
            const result = await window.RegistroLogic.handleSubmit(data, async () => { throw new Error('Falla'); });
            expect(result.success).toBeFalse();
            expect(result.error).toContain('Error en el registro');
            done();
        });
    });
});
