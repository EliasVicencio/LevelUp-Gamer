import React from 'react';

import {
    render,
    screen,
    fireEvent,
    waitFor,
    act
} from '@testing-library/react';

import Login from './Login';
import Registro from './Registro';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
    useNavigate: jest.fn(),

    Link: ({ to, children, ...props }) => (
        <a href={to} {...props}>
            {children}
        </a>
    )
}), { virtual: true });

jest.mock('../context/AuthContext', () => ({
    useAuth: jest.fn()
}));

const login = jest.fn();
const register = jest.fn();
const navigate = jest.fn();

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
    rol: 'ROLE_ADMIN'
};

const successfulResponse = user => ({
    success: true,
    data: {
        token: 'token-simulado',
        user
    }
});

const changeField = (label, value) => {
    fireEvent.change(
        screen.getByLabelText(label),
        { target: { value } }
    );
};

const fillLogin = (
    email = 'cliente@example.com',
    password = 'password123'
) => {
    changeField(/^Correo electrónico$/, email);
    changeField(/^Contraseña$/, password);
};

const submitLogin = () => {
    fireEvent.click(
        screen.getByRole('button', {
            name: /^Iniciar sesión$/
        })
    );
};

const fillRegistration = ({
    nombre = 'Cliente QA',
    email = 'cliente@example.com',
    password = 'password123',
    confirmPassword = 'password123'
} = {}) => {
    changeField(/^Nombre completo/, nombre);
    changeField(/^Correo electrónico/, email);
    changeField(/^Contraseña \*/, password);
    changeField(/^Confirmar contraseña/, confirmPassword);
};

const submitRegistration = () => {
    fireEvent.click(
        screen.getByRole('button', {
            name: 'Crear mi cuenta'
        })
    );
};

beforeEach(() => {
    jest.resetAllMocks();
    localStorage.clear();

    useNavigate.mockReturnValue(navigate);

    useAuth.mockReturnValue({
        login,
        register
    });
});

afterEach(() => {
    localStorage.clear();
});

// =====================================================
// LOGIN
// =====================================================

describe('Login React - LevelUp Gamer 2.0', () => {

    test('renderiza correctamente el formulario', () => {
        render(<Login />);

        expect(
            screen.getByRole('heading', {
                name: 'Bienvenido de vuelta'
            })
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText(/^Correo electrónico$/)
        ).toBeRequired();

        expect(
            screen.getByLabelText(/^Contraseña$/)
        ).toBeRequired();

        expect(
            screen.getByRole('button', {
                name: 'Iniciar sesión'
            })
        ).toBeEnabled();
    });

    test('permite mostrar y ocultar la contraseña', () => {
        render(<Login />);

        const password = screen.getByLabelText(
            /^Contraseña$/
        );

        expect(password).toHaveAttribute(
            'type',
            'password'
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Mostrar contraseña'
            })
        );

        expect(password).toHaveAttribute('type', 'text');

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Ocultar contraseña'
            })
        );

        expect(password).toHaveAttribute(
            'type',
            'password'
        );
    });

    test('rechaza formularios vacíos', () => {
        render(<Login />);

        const form = screen.getByRole('button', {
            name: 'Iniciar sesión'
        }).closest('form');

        fireEvent.submit(form);

        expect(screen.getByRole('alert'))
            .toHaveTextContent(
                'Por favor, completa todos los campos.'
            );

        expect(login).not.toHaveBeenCalled();
        expect(navigate).not.toHaveBeenCalled();
    });

    test('normaliza el correo sin modificar la contraseña', async () => {
        login.mockResolvedValue(
            successfulResponse(client)
        );

        render(<Login />);

        fillLogin(
            'CLIENTE@EXAMPLE.COM',
            ' Password123 '
        );

        submitLogin();

        await waitFor(() => {
            expect(login).toHaveBeenCalledWith(
                'cliente@example.com',
                ' Password123 '
            );
        });

        await waitFor(() => {
            expect(navigate).toHaveBeenCalledWith(
                '/',
                { replace: true }
            );
        });
    });

    test('redirige correctamente a un cliente', async () => {
        login.mockResolvedValue(
            successfulResponse(client)
        );

        render(<Login />);

        fillLogin();
        submitLogin();

        await waitFor(() => {
            expect(navigate).toHaveBeenCalledWith(
                '/',
                { replace: true }
            );
        });
    });

    test('redirige correctamente a un administrador', async () => {
        login.mockResolvedValue(
            successfulResponse(admin)
        );

        render(<Login />);

        fillLogin(admin.email);
        submitLogin();

        await waitFor(() => {
            expect(navigate).toHaveBeenCalledWith(
                '/admin/dashboard',
                { replace: true }
            );
        });
    });

    test('muestra errores de credenciales incorrectas', async () => {
        login.mockResolvedValue({
            success: false,
            error: 'Credenciales incorrectas'
        });

        render(<Login />);

        fillLogin();
        submitLogin();

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent('Credenciales incorrectas');

        expect(navigate).not.toHaveBeenCalled();
    });

    test('maneja excepciones durante la autenticación', async () => {
        login.mockRejectedValue(
            new Error('Falla simulada')
        );

        render(<Login />);

        fillLogin();
        submitLogin();

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Error al iniciar sesión. Intenta nuevamente.'
        );

        expect(navigate).not.toHaveBeenCalled();
    });

    test('deshabilita los controles mientras inicia sesión', async () => {
        let resolveLogin;

        login.mockReturnValue(
            new Promise(resolve => {
                resolveLogin = resolve;
            })
        );

        render(<Login />);

        fillLogin();
        submitLogin();

        expect(
            screen.getByRole('button', {
                name: 'Iniciando sesión...'
            })
        ).toBeDisabled();

        expect(
            screen.getByLabelText(/^Correo electrónico$/)
        ).toBeDisabled();

        expect(
            screen.getByLabelText(/^Contraseña$/)
        ).toBeDisabled();

        expect(
            screen.getByRole('button', {
                name: 'Mostrar contraseña'
            })
        ).toBeDisabled();

        await act(async () => {
            resolveLogin(successfulResponse(client));
        });

        expect(navigate).toHaveBeenCalledTimes(1);
    });

    test('limpia el mensaje de error al editar un campo', async () => {
        login.mockResolvedValue({
            success: false,
            error: 'Credenciales incorrectas'
        });

        render(<Login />);

        fillLogin();
        submitLogin();

        await screen.findByRole('alert');

        changeField(
            /^Correo electrónico$/,
            'otro@example.com'
        );

        expect(
            screen.queryByRole('alert')
        ).not.toBeInTheDocument();
    });

    test('incluye los enlaces de registro y administración', () => {
        render(<Login />);

        expect(
            screen.getByRole('link', {
                name: 'Regístrate'
            })
        ).toHaveAttribute('href', '/registro');

        expect(
            screen.getByRole('link', {
                name: 'Acceso administrativo'
            })
        ).toHaveAttribute('href', '/admin/login');
    });

});

// =====================================================
// REGISTRO
// =====================================================

describe('Registro React - LevelUp Gamer 2.0', () => {

    test('renderiza correctamente el formulario', () => {
        render(<Registro />);

        expect(
            screen.getByRole('heading', {
                name: 'Crea tu cuenta'
            })
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText(/^Nombre completo/)
        ).toBeRequired();

        expect(
            screen.getByLabelText(/^Correo electrónico/)
        ).toBeRequired();

        expect(
            screen.getByLabelText(/^Contraseña \*/)
        ).toBeRequired();

        expect(
            screen.getByLabelText(/^Confirmar contraseña/)
        ).toBeRequired();
    });

    test('rechaza campos obligatorios vacíos', () => {
        render(<Registro />);

        const form = screen.getByRole('button', {
            name: 'Crear mi cuenta'
        }).closest('form');

        fireEvent.submit(form);

        expect(screen.getByRole('alert'))
            .toHaveTextContent(
                'Por favor, completa todos los campos obligatorios.'
            );

        expect(register).not.toHaveBeenCalled();
    });

    test('rechaza contraseñas que no coinciden', () => {
        render(<Registro />);

        fillRegistration({
            confirmPassword: 'diferente123'
        });

        submitRegistration();

        expect(screen.getByRole('alert'))
            .toHaveTextContent(
                'Las contraseñas no coinciden.'
            );

        expect(register).not.toHaveBeenCalled();
    });

    test('rechaza contraseñas demasiado cortas', () => {
        render(<Registro />);

        fillRegistration({
            password: '12345',
            confirmPassword: '12345'
        });

        submitRegistration();

        expect(screen.getByRole('alert'))
            .toHaveTextContent(
                'La contraseña debe tener al menos 6 caracteres.'
            );

        expect(register).not.toHaveBeenCalled();
    });

    test('rechaza correos electrónicos inválidos', () => {
        render(<Registro />);

        fillRegistration({
            email: 'correo-invalido'
        });

        const form = screen.getByRole('button', {
            name: 'Crear mi cuenta'
        }).closest('form');

        fireEvent.submit(form);

        expect(screen.getByRole('alert'))
            .toHaveTextContent(
                'Ingresa un correo electrónico válido.'
            );

        expect(register).not.toHaveBeenCalled();
    });

    test('normaliza los datos antes de solicitar el registro', async () => {
        register.mockResolvedValue(
            successfulResponse(client)
        );

        render(<Registro />);

        fillRegistration({
            nombre: ' Cliente QA ',
            email: 'CLIENTE@EXAMPLE.COM'
        });

        changeField(/^Teléfono$/, ' +56912345678 ');
        changeField(/^Dirección$/, ' Calle QA 123 ');
        changeField(/^Fecha de nacimiento$/, '2000-01-01');

        submitRegistration();

        await waitFor(() => {
            expect(register).toHaveBeenCalledWith({
                nombre: 'Cliente QA',
                email: 'cliente@example.com',
                password: 'password123',
                confirmPassword: 'password123',
                telefono: '+56912345678',
                direccion: 'Calle QA 123',
                fechaNacimiento: '2000-01-01'
            });
        });

        await waitFor(() => {
            expect(navigate).toHaveBeenCalledWith(
                '/',
                { replace: true }
            );
        });
    });

    test('permite registrarse sin campos opcionales', async () => {
        register.mockResolvedValue(
            successfulResponse(client)
        );

        render(<Registro />);

        fillRegistration();
        submitRegistration();

        await waitFor(() => {
            expect(register).toHaveBeenCalledWith(
                expect.objectContaining({
                    telefono: '',
                    direccion: '',
                    fechaNacimiento: ''
                })
            );
        });

        await waitFor(() => {
            expect(navigate).toHaveBeenCalledWith(
                '/',
                { replace: true }
            );
        });
    });

    test('redirige al inicio después de un registro exitoso', async () => {
        register.mockResolvedValue(
            successfulResponse(client)
        );

        render(<Registro />);

        fillRegistration();
        submitRegistration();

        await waitFor(() => {
            expect(navigate).toHaveBeenCalledWith(
                '/',
                { replace: true }
            );
        });
    });

    test('muestra errores de registros duplicados', async () => {
        register.mockResolvedValue({
            success: false,
            error: 'El registro ya existe'
        });

        render(<Registro />);

        fillRegistration();
        submitRegistration();

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent('El registro ya existe');

        expect(navigate).not.toHaveBeenCalled();
    });

    test('maneja excepciones durante el registro', async () => {
        register.mockRejectedValue(
            new Error('Falla simulada')
        );

        render(<Registro />);

        fillRegistration();
        submitRegistration();

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Error al registrarse. Intenta nuevamente.'
        );

        expect(navigate).not.toHaveBeenCalled();
    });

    test('deshabilita los controles durante el registro', async () => {
        let resolveRegistration;

        register.mockReturnValue(
            new Promise(resolve => {
                resolveRegistration = resolve;
            })
        );

        render(<Registro />);

        fillRegistration();
        submitRegistration();

        expect(
            screen.getByRole('button', {
                name: 'Creando tu cuenta...'
            })
        ).toBeDisabled();

        expect(
            screen.getByLabelText(/^Nombre completo/)
        ).toBeDisabled();

        expect(
            screen.getByLabelText(/^Correo electrónico/)
        ).toBeDisabled();

        expect(
            screen.getByLabelText(/^Contraseña \*/)
        ).toBeDisabled();

        await act(async () => {
            resolveRegistration(
                successfulResponse(client)
            );
        });

        expect(navigate).toHaveBeenCalledTimes(1);
    });

    test('permite controlar independientemente ambas contraseñas', () => {
        render(<Registro />);

        const password = screen.getByLabelText(
            /^Contraseña \*/
        );

        const confirmation = screen.getByLabelText(
            /^Confirmar contraseña/
        );

        const buttons = screen.getAllByRole('button', {
            name: 'Mostrar contraseña'
        });

        fireEvent.click(buttons[0]);

        expect(password).toHaveAttribute('type', 'text');

        expect(confirmation).toHaveAttribute(
            'type',
            'password'
        );

        fireEvent.click(buttons[1]);

        expect(confirmation).toHaveAttribute(
            'type',
            'text'
        );
    });

    test('asocia la ayuda de contraseña con su campo', () => {
        render(<Registro />);

        const password = screen.getByLabelText(
            /^Contraseña \*/
        );

        expect(password).toHaveAttribute(
            'aria-describedby',
            'registro-password-hint'
        );

        expect(password).toHaveAccessibleDescription(
            'Mínimo 6 caracteres. Se recomienda una contraseña larga y única.'
        );
    });

    test('incluye el enlace para iniciar sesión', () => {
        render(<Registro />);

        expect(
            screen.getByRole('link', {
                name: 'Inicia sesión'
            })
        ).toHaveAttribute('href', '/login');
    });

});