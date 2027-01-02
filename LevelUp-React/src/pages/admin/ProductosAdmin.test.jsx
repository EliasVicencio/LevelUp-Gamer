// LU_PRODUCT_IMAGES_V1
import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import ProductosAdmin from './ProductosAdmin';
import { useProductos } from '../../context/ProductosContext';

jest.mock('../../components/AdminLayout', () => ({
    __esModule: true,
    default: ({ actions, children }) => <>{actions}{children}</>,
    AdminIcon: () => <span aria-hidden="true">icon</span>
}));

jest.mock('../../context/ProductosContext', () => ({ useProductos: jest.fn() }));

const url = 'https://cdn.example.test/control.webp';
const product = {
    id: 1, codigo: 'QA-1', nombre: 'Control Gamer', categoria: 'Accesorios',
    precio: 29990, descripcion: 'Control QA', stock: 5, imagenUrl: url
};
const add = jest.fn();
const update = jest.fn();

beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 0);
    add.mockResolvedValue(product);
    update.mockResolvedValue(product);
    useProductos.mockReturnValue({
        productos: [product], agregarProducto: add, actualizarProducto: update,
        eliminarProducto: jest.fn(), cargarProductos: jest.fn(), loading: false, error: null
    });
});
afterEach(() => jest.restoreAllMocks());

function openEdit() {
    fireEvent.click(screen.getByRole('button', { name: 'Editar Control Gamer' }));
    return screen.getByLabelText('URL de la imagen (opcional)');
}

test('permite crear un producto con imagen y vista previa', async () => {
    render(<ProductosAdmin />);
    fireEvent.click(screen.getByRole('button', { name: /Nuevo producto/i }));
    for (const [label, value] of [
        [/Código/, 'QA-2'], [/Nombre del producto/, 'Teclado'],
        [/Categoría/, 'Accesorios'], [/Precio/, '49990'], [/Stock/, '3']
    ]) {
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.change(screen.getByLabelText('URL de la imagen (opcional)'), {
        target: { value: url }
    });
    expect(screen.getByRole('img', { name: 'Vista previa del producto' }))
        .toHaveAttribute('src', url);
    fireEvent.click(screen.getByRole('button', { name: 'Crear producto' }));
    await waitFor(() => expect(add).toHaveBeenCalledWith(expect.objectContaining({
        codigo: 'QA-2', nombre: 'Teclado', imagenUrl: url, stock: 3
    })));
});

test('edición conserva la imagen existente y muestra miniatura', async () => {
    render(<ProductosAdmin />);
    expect(within(screen.getByRole('row', { name: /Control Gamer/ }))
        .getByRole('img', { name: 'Control Gamer' })).toHaveAttribute('src', url);
    expect(openEdit()).toHaveValue(url);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(update).toHaveBeenCalledWith(1,
        expect.objectContaining({ imagenUrl: url })));
});

test('permite eliminar la imagen dejando el campo vacío', async () => {
    render(<ProductosAdmin />);
    fireEvent.change(openEdit(), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await waitFor(() => expect(update).toHaveBeenCalledWith(1,
        expect.objectContaining({ imagenUrl: null })));
});

test('una URL no HTTPS no se guarda', () => {
    render(<ProductosAdmin />);
    fireEvent.change(openEdit(), { target: { value: 'http://example.test/foto.png' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/HTTPS/i);
    expect(update).not.toHaveBeenCalled();
});
