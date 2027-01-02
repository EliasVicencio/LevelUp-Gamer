// LU_PRODUCT_IMAGES_V1
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ProductImage, { getProductImageUrl } from './ProductImage';

const url = 'https://cdn.example.test/product.webp';

test('acepta una URL HTTPS y recorta espacios exteriores', () => {
    expect(getProductImageUrl('  ' + url + '  ')).toBe(url);
});

test.each([
    '', 'http://example.test/image.png', 'blob:abc', 'data:image/png;base64,abc',
    'javascript:alert(1)', 'https://user:pass@example.test/image.png',
    'https://example.test/' + 'x'.repeat(260), '/local.png'
])('rechaza la referencia insegura o inválida %s', value => {
    expect(getProductImageUrl(value)).toBe('');
});

test('muestra el icono alternativo si no hay imagen', () => {
    render(<ProductImage src={null}><span>Sin imagen</span></ProductImage>);
    expect(screen.getByText('Sin imagen')).toBeInTheDocument();
});

test('renderiza la imagen y recupera el icono si falla la carga', () => {
    const { rerender } = render(
        <ProductImage src={url} alt="Control">
            <span>Sin imagen</span>
        </ProductImage>
    );
    const image = screen.getByRole('img', { name: 'Control' });
    expect(image).toHaveAttribute('src', url);
    fireEvent.error(image);
    expect(screen.getByText('Sin imagen')).toBeInTheDocument();
    rerender(
        <ProductImage src="https://cdn.example.test/new.webp" alt="Control">
            <span>Sin imagen</span>
        </ProductImage>
    );
    expect(screen.getByRole('img', { name: 'Control' })).toBeInTheDocument();
});
