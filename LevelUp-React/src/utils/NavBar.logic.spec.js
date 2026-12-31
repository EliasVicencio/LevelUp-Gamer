import './NavBar.logic';

describe('NavBarLogic', () => {

    describe('toggleDropdown', () => {

        test('cierra el dropdown cuando está abierto', () => {
            expect(window.NavBarLogic.toggleDropdown(true))
                .toBe(false);
        });

        test('devuelve false cuando recibe un valor inválido', () => {
            expect(window.NavBarLogic.toggleDropdown('no_boolean'))
                .toBe(false);
        });

        test('abre el dropdown cuando está cerrado', () => {
            expect(window.NavBarLogic.toggleDropdown(false))
                .toBe(true);
        });

    });

    describe('closeDropdown', () => {

        test('cierra correctamente el dropdown', () => {
            expect(window.NavBarLogic.closeDropdown())
                .toBe(false);
        });

        test('devuelve false incluso con argumentos inválidos', () => {
            expect(window.NavBarLogic.closeDropdown('invalido'))
                .toBe(false);
        });

        test('devuelve un valor booleano', () => {
            const result = window.NavBarLogic.closeDropdown();

            expect(typeof result).toBe('boolean');
            expect(result).toBe(false);
        });

    });

    describe('handleClickOutside', () => {

        test('detecta correctamente un clic externo', () => {
            const dropdown = document.createElement('div');
            const outside = document.createElement('button');

            const ref = { current: dropdown };
            const event = { target: outside };

            expect(
                window.NavBarLogic.handleClickOutside(ref, event)
            ).toBe(true);
        });

        test('mantiene abierto el dropdown ante un clic interno', () => {
            const dropdown = document.createElement('div');
            const button = document.createElement('button');

            dropdown.appendChild(button);

            const ref = { current: dropdown };
            const event = { target: button };

            expect(
                window.NavBarLogic.handleClickOutside(ref, event)
            ).toBe(false);
        });

        test('maneja correctamente referencias inválidas', () => {
            expect(
                window.NavBarLogic.handleClickOutside(null, {})
            ).toBe(false);

            expect(
                window.NavBarLogic.handleClickOutside(
                    { current: null },
                    {}
                )
            ).toBe(false);
        });

    });

});