import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { CartProvider, useCart } from './CartContext';

const product = {
    id: 1,
    nombre: 'Control Gamer',
    precio: 29990,
    stock: 5
};

const secondProduct = {
    id: 2,
    nombre: 'Teclado RGB',
    precio: 49990,
    stock: 3
};

const wrapper = ({ children }) => (
    <CartProvider>{children}</CartProvider>
);

const setup = () => renderHook(
    () => useCart(),
    { wrapper }
);

describe('CartContext - LevelUp Gamer 2.0', () => {

    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        localStorage.clear();
        jest.restoreAllMocks();
    });

    // ESTADO INICIAL

    test('inicia con el carrito vacío', () => {
        const { result } = setup();

        expect(result.current.cart).toEqual([]);
        expect(result.current.totalItems).toBe(0);
        expect(result.current.getTotal()).toBe(0);
    });

    // AGREGAR PRODUCTOS

    test('agrega correctamente un producto', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
        });

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.isInCart(1)).toBe(true);
        expect(result.current.getProductQuantity(1)).toBe(1);
    });

    test('acumula cantidades sin duplicar productos', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
            result.current.addToCart(product);
        });

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.getProductQuantity(1)).toBe(2);
    });

    test('respeta el stock al agregar productos', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                quantity: 20
            });
        });

        expect(result.current.getProductQuantity(1)).toBe(5);
    });

    test('rechaza productos sin stock', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                stock: 0
            });
        });

        expect(result.current.cart).toEqual([]);
    });

    test('rechaza productos con precios inválidos', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                precio: -100
            });

            result.current.addToCart({
                ...product,
                precio: 'invalido'
            });

            result.current.addToCart({
                ...product,
                precio: Infinity
            });
        });

        expect(result.current.cart).toEqual([]);
    });

    test('rechaza productos inválidos o sin identificador', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(null);

            result.current.addToCart({
                nombre: 'Producto inválido',
                precio: 1000,
                stock: 5
            });
        });

        expect(result.current.cart).toEqual([]);
    });

    // CANTIDADES

    test('incrementa cantidades sin superar el stock', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                quantity: 4
            });

            result.current.incrementQuantity(1);
            result.current.incrementQuantity(1);
        });

        expect(result.current.getProductQuantity(1)).toBe(5);
    });

    test('disminuye correctamente la cantidad', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                quantity: 3
            });

            result.current.decrementQuantity(1);
        });

        expect(result.current.getProductQuantity(1)).toBe(2);
    });

    test('elimina el producto cuando la cantidad llega a cero', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
            result.current.decrementQuantity(1);
        });

        expect(result.current.cart).toEqual([]);
        expect(result.current.isInCart(1)).toBe(false);
    });

    test('limita las actualizaciones de cantidad al stock', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
            result.current.updateQuantity(1, 100);
        });

        expect(result.current.getProductQuantity(1)).toBe(5);
    });

    test('ignora cantidades negativas, decimales o inválidas', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
            result.current.updateQuantity(1, -2);
            result.current.updateQuantity(1, 1.5);
            result.current.updateQuantity(1, 'abc');
            result.current.updateQuantity(1, null);
        });

        expect(result.current.getProductQuantity(1)).toBe(1);
    });

    // ELIMINACIÓN

    test('elimina únicamente el producto seleccionado', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
            result.current.addToCart(secondProduct);
            result.current.removeFromCart(1);
        });

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.isInCart(1)).toBe(false);
        expect(result.current.isInCart(2)).toBe(true);
    });

    test('vacía completamente el carrito', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart(product);
            result.current.addToCart(secondProduct);
            result.current.clearCart();
        });

        expect(result.current.cart).toEqual([]);
        expect(result.current.totalItems).toBe(0);
        expect(result.current.getTotal()).toBe(0);
        expect(result.current.cartStats.isEmpty).toBe(true);
    });

    // TOTALES

    test('calcula correctamente los totales sin impuestos adicionales', () => {
        const { result } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                quantity: 2
            });

            result.current.addToCart(secondProduct);
        });

        expect(result.current.totalItems).toBe(3);
        expect(result.current.subtotal).toBe(109970);
        expect(result.current.getTotal()).toBe(109970);
        expect(result.current.totalWithTax).toBe(109970);
    });

    // PERSISTENCIA

    test('guarda y recupera el carrito desde localStorage', () => {
        const { result, unmount } = setup();

        act(() => {
            result.current.addToCart({
                ...product,
                quantity: 2
            });
        });

        const saved = JSON.parse(
            localStorage.getItem('cart')
        );

        expect(saved).toHaveLength(1);
        expect(saved[0].quantity).toBe(2);

        unmount();

        const restored = setup();

        expect(
            restored.result.current.getProductQuantity(1)
        ).toBe(2);
    });

    test('maneja datos corruptos en localStorage', () => {
        jest.spyOn(console, 'error')
            .mockImplementation(() => {});

        localStorage.setItem('cart', '{json-invalido');

        const { result } = setup();

        expect(result.current.cart).toEqual([]);
        expect(result.current.getTotal()).toBe(0);
    });

    test('normaliza duplicados y cantidades almacenadas', () => {
        localStorage.setItem('cart', JSON.stringify([
            {
                ...product,
                cantidad: 3
            },
            {
                ...product,
                quantity: 4
            },
            {
                ...secondProduct,
                stock: 0,
                quantity: 1
            }
        ]));

        const { result } = setup();

        expect(result.current.cart).toHaveLength(1);
        expect(result.current.getProductQuantity(1)).toBe(5);
        expect(result.current.cartItems[0].cantidad).toBe(5);
        expect(result.current.cartItems[0].quantity).toBe(5);
    });

});