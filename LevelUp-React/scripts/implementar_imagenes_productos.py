#!/usr/bin/env python3
r"""LevelUp Gamer 2.0 — habilitar imágenes de productos vía HTTPS.
Desde el frontend: python .\scripts\implementar_imagenes_productos.py
Usa --dry-run para inspección sin cambios. Sin red, dependencias o cambios en Java.
"""
import argparse
import os
from pathlib import Path
import shutil
import tempfile
import re
import sys

MARK = "LU_PRODUCT_IMAGES_V1"

COMPONENT = """// LU_PRODUCT_IMAGES_V1
import React, { useState } from 'react';
import '../styles/product-image.css';

// La entidad Producto conserva el String imagenUrl (255 caracteres por defecto).
// No se guardan archivos locales, base64, credenciales ni URLs inseguras.
export const MAX_PRODUCT_IMAGE_URL = 255;

export function getProductImageUrl(value) {
    if (typeof value !== 'string') return '';
    const url = value.trim();
    if (!/^https:\\/\\//i.test(url) || url.length > MAX_PRODUCT_IMAGE_URL || /\\s/.test(url)) return '';

    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:' && parsed.hostname &&
            !parsed.username && !parsed.password ? url : '';
    } catch {
        return '';
    }
}

function ImageWithFallback({ src, alt, children }) {
    const [failed, setFailed] = useState(false);
    if (failed) return <>{children}</>;

    return (
        <img
            className="lu-product-image"
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
        />
    );
}

export default function ProductImage({ src, alt = '', children }) {
    const url = getProductImageUrl(src);
    if (!url) return <>{children}</>;

    return (
        <ImageWithFallback key={url} src={url} alt={alt}>
            {children}
        </ImageWithFallback>
    );
}
"""

CSS = """/* LU_PRODUCT_IMAGES_V1 */
.lu-product-image {
    display: block;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    object-fit: contain;
    border-radius: inherit;
}

.lu-catalog-visual,
.lu-product-visual,
.lu-cart-visual,
.lu-checkout-product-icon,
.lu-admin-inventory-product-icon {
    overflow: hidden;
}

.lu-catalog-visual .lu-badge {
    z-index: 1;
}

.lu-inventory-image-preview {
    display: grid;
    place-items: center;
    width: min(100%, 200px);
    aspect-ratio: 4 / 3;
    overflow: hidden;
    border-radius: var(--lu-radius-md, 12px);
    background: var(--lu-primary-soft, #17282a);
    color: var(--lu-primary, #00ff91);
    border: 1px solid var(--lu-border, #303045);
}

.lu-inventory-image-hint {
    color: var(--lu-text-muted, #aaa);
    font-size: 0.8rem;
    overflow-wrap: anywhere;
}
"""

ADMIN_FIELD = """                            <div className="lu-admin-inventory-field full">
                                <label htmlFor="inventory-image-url">
                                    URL de la imagen (opcional)
                                </label>

                                <input
                                    id="inventory-image-url"
                                    type="url"
                                    name="imagenUrl"
                                    className="lu-input"
                                    maxLength={MAX_PRODUCT_IMAGE_URL}
                                    value={nuevoProducto.imagenUrl}
                                    onChange={handleInputChange}
                                    placeholder="https://cdn.ejemplo.com/producto.webp"
                                    aria-describedby="inventory-image-hint"
                                    disabled={busy}
                                />

                                <small
                                    id="inventory-image-hint"
                                    className="lu-inventory-image-hint"
                                >
                                    Pega el enlace HTTPS directo a una imagen pública.
                                    Deja el campo vacío para usar el icono predeterminado.
                                </small>

                                <div className="lu-inventory-image-preview">
                                    <ProductImage
                                        src={nuevoProducto.imagenUrl}
                                        alt="Vista previa del producto"
                                    >
                                        <AdminIcon name="package" size={36} />
                                    </ProductImage>
                                </div>
                            </div>

"""

COMPONENT_TEST = """// LU_PRODUCT_IMAGES_V1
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
"""

ADMIN_TEST = """// LU_PRODUCT_IMAGES_V1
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
"""

CATALOG_TEST = """// LU_PRODUCT_IMAGES_V1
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
"""

def one(text, old, new, file):
    if text.count(old) != 1:
        raise RuntimeError(f"Ancla inesperada en {file}: {old[:80]!r}. No se modificará el proyecto.")
    return text.replace(old, new, 1)

def wrap_visual(text, class_name, variable, file):
    pattern = re.compile(
        r'(?m)^(?P<indent> +)<div className="' + re.escape(class_name) +
        r'">\n(?P<svg>[ ]+<svg\b[\s\S]*?</svg>)'
    )
    matches = list(pattern.finditer(text))
    if len(matches) != 1:
        raise RuntimeError(f"No encontré la imagen de respaldo exacta en {file}.")
    m = matches[0]
    indent = m.group("indent") + "    "
    fallback = "\n".join("    " + line for line in m.group("svg").splitlines())
    replacement = (
        m.group("indent") + f'<div className="{class_name}">\n' +
        indent + f"<ProductImage src={{{variable}.imagenUrl}} alt={{{variable}.nombre}}>\n" +
        fallback + "\n" + indent + "</ProductImage>"
    )
    return text[:m.start()] + replacement + text[m.end():]

def admin_patch(text, file):
    text = one(text, "import '../../styles/admin-inventory.css';",
        "import ProductImage, { getProductImageUrl, MAX_PRODUCT_IMAGE_URL } from '../../components/ProductImage';\n"
        "import '../../styles/admin-inventory.css';", file)
    text = one(text, "    stock: ''\n};", "    stock: '',\n    imagenUrl: ''\n};", file)
    text = one(text, "            stock: producto.stock ?? ''\n", 
        "            stock: producto.stock ?? '',\n            imagenUrl: producto.imagenUrl ?? ''\n", file)
    text = one(text, "            stock: Number(nuevoProducto.stock)\n",
        "            stock: Number(nuevoProducto.stock),\n"
        "            imagenUrl: getProductImageUrl(nuevoProducto.imagenUrl) || null\n", file)
    text = one(text, "        try {\n            setSaving(true);",
        """        if (String(nuevoProducto.imagenUrl ?? '').trim() && !payload.imagenUrl) {
            setFeedback({
                type: 'error',
                message: 'Ingresa una URL HTTPS válida de hasta 255 caracteres.'
            });
            return;
        }

        try {
            setSaving(true);""", file)
    anchor = '                            <div className="lu-admin-inventory-field full">\n                                <label htmlFor="inventory-description">'
    text = one(text, anchor, ADMIN_FIELD + anchor, file)
    old = """                                                    <div className="lu-admin-inventory-product-icon">
                                                        <AdminIcon
                                                            name="package"
                                                            size={22}
                                                        />
                                                    </div>"""
    new = """                                                    <div className="lu-admin-inventory-product-icon">
                                                        <ProductImage src={producto.imagenUrl} alt={producto.nombre}>
                                                            <AdminIcon name="package" size={22} />
                                                        </ProductImage>
                                                    </div>"""
    return one(text, old, new, file)

NEW_FILES = {
    "src/components/ProductImage.jsx": COMPONENT,
    "src/styles/product-image.css": CSS,
    "src/components/ProductImage.test.jsx": COMPONENT_TEST,
    "src/pages/admin/ProductosAdmin.test.jsx": ADMIN_TEST,
    "src/pages/ProductoImagen.test.jsx": CATALOG_TEST,
}
PAGES = {
    "src/pages/Producto.jsx": ("lu-catalog-visual", "product", "catalogo"),
    "src/pages/Home.jsx": ("lu-product-visual", "product", "home"),
    "src/pages/Carrito.jsx": ("lu-cart-visual", "item", "carrito"),
    "src/pages/Pedido.jsx": ("lu-checkout-product-icon", "item", "checkout"),
}
ADMIN = "src/pages/admin/ProductosAdmin.jsx"

def read(path):
    return path.read_text(encoding="utf-8-sig")

def encode(path, content):
    previous = path.read_bytes() if path.exists() else b""
    if b"\r\n" in previous:
        content = content.replace("\n", "\r\n")
    return (b"\xef\xbb\xbf" if previous.startswith(b"\xef\xbb\xbf") else b"") + content.encode("utf-8")

def plan(root):
    if not (root / "package.json").is_file():
        raise RuntimeError("Ejecuta desde LevelUp-React (no desde la raíz del monorepo).")
    changes = {}
    for rel, content in NEW_FILES.items():
        p = root / rel
        if p.exists() and read(p) != content:
            raise RuntimeError(f"Ya existe {rel} con otro contenido. No se sobrescribirá.")
        if not p.exists():
            changes[rel] = encode(p, content)
    for rel in [ADMIN, *PAGES]:
        p = root / rel
        old = read(p)
        if MARK in old:
            continue
        if rel == ADMIN:
            new = admin_patch(old, rel)
        else:
            class_name, var, style = PAGES[rel]
            anchor = f"import '../styles/{style}.css';"
            new = one(old, anchor, "import ProductImage from '../components/ProductImage';\n" + anchor, rel)
            new = wrap_visual(new, class_name, var, rel)
        new = "// " + MARK + "\n" + new
        changes[rel] = encode(p, new)
    return changes

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", type=Path, default=Path.cwd())
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    root = args.project.resolve()
    if (root / "LevelUp-React" / "package.json").is_file():
        root = root / "LevelUp-React"
    changes = plan(root)
    for rel in changes:
        p = root / rel
        if p.is_symlink() or not p.resolve().is_relative_to(root):
            raise RuntimeError("Ruta no segura: " + rel)
    print("Archivos previstos:", len(changes))
    for rel in changes:
        print("  ", rel)
    if args.dry_run or not changes:
        return
    backup = Path(tempfile.mkdtemp(prefix="LevelUp-product-images-"))
    # Respaldo antes de escribir; registrar también archivos nuevos.
    for rel in changes:
        p = root / rel
        if p.exists():
            copy = backup / rel
            copy.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, copy)
    (backup / "files.txt").write_text("\n".join(
        ("MODIFICADO " if (root / rel).exists() else "NUEVO ") + rel for rel in changes
    ), encoding="utf-8")
    print("Respaldos:", backup)
    written = []
    try:
        for rel, data in changes.items():
            p = root / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            # Reemplazo atómico por archivo.
            with tempfile.NamedTemporaryFile(dir=p.parent, delete=False) as tmp:
                tmp.write(data)
                temp_name = tmp.name
            try:
                os.replace(temp_name, p)
                written.append(rel)
            finally:
                if os.path.exists(temp_name):
                    os.unlink(temp_name)
    except Exception:
        for rel in reversed(written):
            saved = backup / rel
            target = root / rel
            if saved.exists():
                shutil.copy2(saved, target)
            else:
                target.unlink()
        raise
    print("OK: cambios aplicados. Ejecuta las pruebas y npm run build antes de publicar.")

if __name__ == "__main__":
    try:
        main()
    except Exception as ex:
        print("ERROR:", ex, file=sys.stderr)
        sys.exit(1)
