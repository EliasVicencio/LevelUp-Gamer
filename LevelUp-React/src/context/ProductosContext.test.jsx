import React from 'react';
import {
    renderHook,
    act,
    waitFor
} from '@testing-library/react';

import {
    ProductosProvider,
    useProductos
} from './ProductosContext';

import { productoService } from '../services/ProductoService';

jest.mock('../services/ProductoService', () => ({
    productoService: {
        obtenerProductos: jest.fn(),
        crearProducto: jest.fn(),
        actualizarProducto: jest.fn(),
        eliminarProducto: jest.fn()
    }
}));

const products = [
    {
        id: 1,
        nombre: 'Control Gamer',
        codigo: 'CG-001',
        precio: 29990,
        stock: 5
    },
    {
        id: 2,
        nombre: 'Teclado RGB',
        codigo: 'TR-002',
        precio: 49990,
        stock: 0
    }
];

const wrapper = ({ children }) => (
    <ProductosProvider>
        {children}
    </ProductosProvider>
);

const setup = () => renderHook(
    () => useProductos(),
    { wrapper }
);

const setupLoaded = async () => {
    const hook = setup();

    await waitFor(() => {
        expect(hook.result.current.loading).toBe(false);
    });

    return hook;
};

describe('ProductosContext - LevelUp Gamer 2.0', () => {

    beforeEach(() => {
        jest.resetAllMocks();

        productoService.obtenerProductos
            .mockResolvedValue(products);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test('inicia con el estado de carga activo', async () => {
        let resolveRequest;

        productoService.obtenerProductos.mockReturnValue(
            new Promise(resolve => {
                resolveRequest = resolve;
            })
        );

        const { result } = setup();

        expect(result.current.loading).toBe(true);
        expect(result.current.productos).toEqual([]);

        await act(async () => {
            resolveRequest(products);
        });

        expect(result.current.loading).toBe(false);
    });

    test('carga correctamente los productos', async () => {
        const { result } = await setupLoaded();

        expect(result.current.productos).toEqual(products);
        expect(result.current.error).toBeNull();

        expect(
            productoService.obtenerProductos
        ).toHaveBeenCalledTimes(1);
    });

    test('maneja un catálogo vacío', async () => {
        productoService.obtenerProductos
            .mockResolvedValue([]);

        const { result } = await setupLoaded();

        expect(result.current.productos).toEqual([]);
        expect(result.current.error).toBeNull();
    });

    test('maneja errores durante la carga', async () => {
        jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        productoService.obtenerProductos
            .mockRejectedValue(new Error('Error de conexión'));

        const { result } = await setupLoaded();

        expect(result.current.error)
            .toBe('Error al cargar productos');

        expect(result.current.loading).toBe(false);
        expect(result.current.productos).toEqual([]);
    });

    test('permite reintentar una carga fallida', async () => {
        jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        productoService.obtenerProductos
            .mockRejectedValueOnce(new Error('Sin conexión'))
            .mockResolvedValueOnce(products);

        const { result } = await setupLoaded();

        expect(result.current.error).not.toBeNull();

        await act(async () => {
            await result.current.cargarProductos();
        });

        expect(result.current.error).toBeNull();
        expect(result.current.productos).toEqual(products);
        expect(result.current.loading).toBe(false);
    });

    test('agrega un producto correctamente', async () => {
        const newProduct = {
            id: 3,
            nombre: 'Mouse Gamer',
            precio: 19990,
            stock: 10
        };

        productoService.crearProducto
            .mockResolvedValue(newProduct);

        const { result } = await setupLoaded();

        await act(async () => {
            await result.current.agregarProducto(newProduct);
        });

        expect(result.current.productos).toHaveLength(3);

        expect(result.current.productos)
            .toContainEqual(newProduct);

        expect(productoService.crearProducto)
            .toHaveBeenCalledWith(newProduct);
    });

    test('actualiza únicamente el producto seleccionado', async () => {
        const updatedProduct = {
            ...products[0],
            precio: 24990,
            stock: 8
        };

        productoService.actualizarProducto
            .mockResolvedValue(updatedProduct);

        const { result } = await setupLoaded();

        await act(async () => {
            await result.current.actualizarProducto(
                1,
                updatedProduct
            );
        });

        expect(result.current.productos).toEqual([
            updatedProduct,
            products[1]
        ]);

        expect(productoService.actualizarProducto)
            .toHaveBeenCalledWith(1, updatedProduct);
    });

    test('elimina únicamente el producto seleccionado', async () => {
        productoService.eliminarProducto
            .mockResolvedValue(undefined);

        const { result } = await setupLoaded();

        await act(async () => {
            await result.current.eliminarProducto(1);
        });

        expect(result.current.productos)
            .toEqual([products[1]]);

        expect(productoService.eliminarProducto)
            .toHaveBeenCalledWith(1);
    });

});