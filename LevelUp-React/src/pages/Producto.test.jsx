import React from 'react';

import {
    render,
    screen,
    fireEvent,
    within
} from '@testing-library/react';

import Producto from './Producto';

import { useProductos } from '../context/ProductosContext';
import { useCart } from '../context/CartContext';

jest.mock('react-router-dom', () => ({
    Link: ({ to, children, ...props }) => (
        <a href={to} {...props}>
            {children}
        </a>
    )
}), { virtual: true });

jest.mock('../context/ProductosContext', () => ({
    useProductos: jest.fn()
}));

jest.mock('../context/CartContext', () => ({
    useCart: jest.fn()
}));

const products = [
    {
        id: 1,
        nombre: 'Ratón Gamer',
        codigo: 'MG-001',
        descripcion: 'Sensor óptico de alta precisión',
        precio: 19990,
        stock: 5
    },
    {
        id: 2,
        nombre: 'Teclado RGB',
        codigo: 'TR-002',
        descripcion: 'Teclado mecánico',
        precio: 49990,
        stock: 0
    },
    {
        id: 3,
        nombre: 'Control Gamer',
        codigo: 'CG-003',
        descripcion: 'Control inalámbrico',
        precio: 29990,
        stock: 3
    }
];

const addToCart = jest.fn();
const cargarProductos = jest.fn();
const getProductQuantity = jest.fn();

const renderCatalog = (
    productOverrides = {},
    cartOverrides = {}
) => {

    useProductos.mockReturnValue({
        productos: products,
        loading: false,
        error: null,
        cargarProductos,
        ...productOverrides
    });

    useCart.mockReturnValue({
        addToCart,
        getProductQuantity,
        totalItems: 0,
        ...cartOverrides
    });

    return render(<Producto />);
};

const getProductCard = name =>
    screen.getByRole('heading', { name })
        .closest('article');

const getProductNames = () =>
    screen.getAllByRole('article').map(article =>
        within(article).getByRole('heading').textContent
    );

describe('Catálogo - LevelUp Gamer 2.0', () => {

    beforeEach(() => {
        jest.resetAllMocks();
        getProductQuantity.mockReturnValue(0);
    });

    // RENDERIZADO

    test('renderiza correctamente el catálogo', () => {
        renderCatalog();

        expect(
            screen.getByRole('heading', {
                name: 'Catálogo de productos'
            })
        ).toBeInTheDocument();

        expect(screen.getAllByRole('article'))
            .toHaveLength(3);
    });

    // BÚSQUEDA

    test('busca productos por nombre ignorando acentos', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByRole('searchbox'),
            { target: { value: 'raton' } }
        );

        expect(getProductNames()).toEqual([
            'Ratón Gamer'
        ]);
    });

    test('busca productos por código', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByRole('searchbox'),
            { target: { value: 'TR-002' } }
        );

        expect(getProductNames()).toEqual([
            'Teclado RGB'
        ]);
    });

    test('busca productos por descripción', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByRole('searchbox'),
            { target: { value: 'inalambrico' } }
        );

        expect(getProductNames()).toEqual([
            'Control Gamer'
        ]);
    });

    // FILTROS

    test('filtra únicamente productos disponibles', () => {
        renderCatalog();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Disponibles'
            })
        );

        expect(getProductNames()).toEqual([
            'Ratón Gamer',
            'Control Gamer'
        ]);
    });

    test('filtra únicamente productos agotados', () => {
        renderCatalog();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Agotados'
            })
        );

        expect(getProductNames()).toEqual([
            'Teclado RGB'
        ]);
    });

    // ORDENAMIENTO

    test('ordena productos por precio ascendente', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByLabelText('Ordenar por'),
            { target: { value: 'price-asc' } }
        );

        expect(getProductNames()).toEqual([
            'Ratón Gamer',
            'Control Gamer',
            'Teclado RGB'
        ]);
    });

    test('ordena productos por precio descendente', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByLabelText('Ordenar por'),
            { target: { value: 'price-desc' } }
        );

        expect(getProductNames()).toEqual([
            'Teclado RGB',
            'Control Gamer',
            'Ratón Gamer'
        ]);
    });

    test('ordena productos alfabéticamente', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByLabelText('Ordenar por'),
            { target: { value: 'name' } }
        );

        expect(getProductNames()).toEqual([
            'Control Gamer',
            'Ratón Gamer',
            'Teclado RGB'
        ]);
    });

    // ESTADOS DEL CATÁLOGO

    test('muestra el estado de carga', () => {
        renderCatalog({
            loading: true
        });

        expect(
            screen.getByRole('status', {
                name: 'Cargando productos'
            })
        ).toBeInTheDocument();

        expect(screen.queryAllByRole('article'))
            .toHaveLength(0);
    });

    test('muestra errores y permite reintentar', () => {
        renderCatalog({
            error: 'Error al cargar productos'
        });

        expect(
            screen.getByRole('alert')
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Reintentar'
            })
        );

        expect(cargarProductos)
            .toHaveBeenCalledTimes(1);
    });

    test('muestra correctamente un catálogo vacío', () => {
        renderCatalog({
            productos: []
        });

        expect(
            screen.getByText(
                'Próximamente nuevos productos'
            )
        ).toBeInTheDocument();
    });

    test('permite limpiar una búsqueda sin resultados', () => {
        renderCatalog();

        fireEvent.change(
            screen.getByRole('searchbox'),
            { target: { value: 'producto inexistente' } }
        );

        expect(
            screen.getByText('No encontramos resultados')
        ).toBeInTheDocument();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Limpiar filtros'
            })
        );

        expect(screen.getAllByRole('article'))
            .toHaveLength(3);

        expect(screen.getByRole('searchbox'))
            .toHaveValue('');
    });

    // CARRITO

    test('agrega un producto disponible al carrito', () => {
        renderCatalog();

        const card = getProductCard('Ratón Gamer');

        fireEvent.click(
            within(card).getByRole('button', {
                name: 'Agregar al carrito'
            })
        );

        expect(addToCart).toHaveBeenCalledWith({
            ...products[0],
            quantity: 1
        });

        expect(
            screen.getByText(
                'Ratón Gamer agregado al carrito.'
            )
        ).toBeInTheDocument();
    });

    test('deshabilita productos agotados o con stock máximo', () => {
        getProductQuantity.mockImplementation(id =>
            id === 1 ? 5 : 0
        );

        renderCatalog();

        const availableCard = getProductCard('Ratón Gamer');
        const unavailableCard = getProductCard('Teclado RGB');

        expect(
            within(availableCard).getByRole('button', {
                name: 'Stock máximo'
            })
        ).toBeDisabled();

        expect(
            within(unavailableCard).getByRole('button', {
                name: 'Sin stock'
            })
        ).toBeDisabled();

        expect(addToCart).not.toHaveBeenCalled();
    });

});