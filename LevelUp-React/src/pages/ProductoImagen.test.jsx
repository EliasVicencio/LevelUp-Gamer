// LU_PRODUCT_IMAGES_V1
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Producto from './Producto';
import { useProductos } from '../context/ProductosContext';
import { useCart } from '../context/CartContext';

jest.mock('react-router-dom', () => ({
    Link: ({ to, children, ...props }) => <a href={to} {...props}>{children}</a>
}), { virtual: true });
jest.mock('../context/ProductosContext', () => ({ useProductos: jest.fn() }));
jest.mock('../context/CartContext', () => ({ useCart: jest.fn() }));

test('el catálogo muestra la imagen guardada, conservando las tarjetas sin imagen', () => {
    const url = 'https://cdn.example.test/keyboard.webp';
    useProductos.mockReturnValue({
        productos: [
            { id: 1, codigo: 'T1', nombre: 'Teclado', precio: 49990, stock: 5, imagenUrl: url },
            { id: 2, codigo: 'C1', nombre: 'Control', precio: 29990, stock: 0, imagenUrl: null }
        ], loading: false, error: null, cargarProductos: jest.fn()
    });
    useCart.mockReturnValue({
        addToCart: jest.fn(), getProductQuantity: () => 0, totalItems: 0
    });
    render(<Producto />);
    const image = screen.getByRole('img', { name: 'Teclado' });
    expect(image).toHaveAttribute('src', url);
    expect(screen.queryByRole('img', { name: 'Control' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Control' })).toBeInTheDocument();
    fireEvent.error(image);
    expect(screen.queryByRole('img', { name: 'Teclado' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Teclado' })).toBeInTheDocument();
});
