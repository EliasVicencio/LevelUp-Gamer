// LU_PRODUCT_IMAGES_V1
import React, { useMemo, useState, useRef } from 'react';
import { useProductos } from '../../context/ProductosContext';
import AdminLayout, {
    AdminIcon
} from '../../components/AdminLayout';
import ProductImage, { getProductImageUrl, MAX_PRODUCT_IMAGE_URL } from '../../components/ProductImage';
import '../../styles/admin-inventory.css';

const emptyProduct = {
    codigo: '',
    nombre: '',
    categoria: '',
    precio: '',
    descripcion: '',
    stock: '',
    imagenUrl: ''
};

const formatPrice = value =>
    new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(Number(value) || 0);

const normalize = value =>
    String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

const getErrorMessage = (error, fallback) => {
    const message = error?.response?.data?.message;

    return typeof message === 'string'
        ? message
        : fallback;
};

export default function ProductosAdmin() {
    const {
        productos,
        agregarProducto,
        actualizarProducto,
        eliminarProducto,
        cargarProductos,
        loading,
        error
    } = useProductos();

    const [nuevoProducto, setNuevoProducto] = useState({
        ...emptyProduct
    });

    const [editando, setEditando] = useState(null);
    const [formOpen, setFormOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [stockFilter, setStockFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [feedback, setFeedback] = useState(null);

    const formRef = useRef(null);

    const busy = saving || deletingId !== null;

    const catalog = useMemo(
        () => Array.isArray(productos) ? productos : [],
        [productos]
    );

    // Inventory indicators

    const stats = useMemo(() => {
        const total = catalog.length;

        const stockTotal = catalog.reduce(
            (sum, product) =>
                sum + (Number(product.stock) || 0),
            0
        );

        const averagePrice = total
            ? catalog.reduce(
                (sum, product) =>
                    sum + (Number(product.precio) || 0),
                0
            ) / total
            : 0;

        const categories = new Set(
            catalog
                .map(product => String(
                    product.categoria ?? ''
                ).trim())
                .filter(Boolean)
        ).size;

        return {
            total,
            stockTotal,
            averagePrice,
            categories
        };
    }, [catalog]);

    const categories = useMemo(() => {
        return [...new Set(
            catalog
                .map(product => String(
                    product.categoria ?? ''
                ).trim())
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b, 'es'));
    }, [catalog]);

    // Search and filters

    const filteredProducts = useMemo(() => {
        const query = normalize(search);

        return catalog.filter(product => {
            const searchable = normalize([
                product.codigo,
                product.nombre,
                product.categoria,
                product.descripcion
            ].join(' '));

            const matchesSearch = searchable.includes(query);

            const stock = Number(product.stock) || 0;

            const matchesStock =
                stockFilter === 'all' ||
                (stockFilter === 'available' && stock > 0) ||
                (stockFilter === 'unavailable' && stock <= 0);

            const matchesCategory =
                categoryFilter === 'all' ||
                String(product.categoria ?? '').trim() ===
                    categoryFilter;

            return matchesSearch &&
                matchesStock &&
                matchesCategory;
        });
    }, [catalog, search, stockFilter, categoryFilter]);

    const resetFilters = () => {
        setSearch('');
        setStockFilter('all');
        setCategoryFilter('all');
    };

    // Product form

    const scrollToForm = () => {
        requestAnimationFrame(() => {
            formRef.current?.scrollIntoView({
                block: 'start'
            });

            formRef.current
                ?.querySelector('input')
                ?.focus({ preventScroll: true });
        });
    };

    const iniciarCreacion = () => {
        if (busy) return;

        setEditando(null);
        setNuevoProducto({ ...emptyProduct });
        setFeedback(null);
        setFormOpen(true);

        scrollToForm();
    };

    const iniciarEdicion = producto => {
        if (busy) return;

        setEditando(producto);

        setNuevoProducto({
            codigo: producto.codigo ?? '',
            nombre: producto.nombre ?? '',
            categoria: producto.categoria ?? '',
            precio: producto.precio ?? '',
            descripcion: producto.descripcion ?? '',
            stock: producto.stock ?? '',
            imagenUrl: producto.imagenUrl ?? ''
        });

        setFeedback(null);
        setFormOpen(true);

        scrollToForm();
    };

    const cerrarFormulario = () => {
        setEditando(null);
        setNuevoProducto({ ...emptyProduct });
        setFormOpen(false);
    };

    const handleInputChange = event => {
        const { name, value } = event.target;

        setNuevoProducto(previous => ({
            ...previous,
            [name]: value
        }));

        setFeedback(null);
    };

    // Create and update

    const handleGuardarProducto = async event => {
        event.preventDefault();

        if (busy) return;

        const payload = {
            codigo: String(nuevoProducto.codigo).trim(),
            nombre: String(nuevoProducto.nombre).trim(),
            categoria: String(nuevoProducto.categoria).trim(),
            precio: Number(nuevoProducto.precio),
            descripcion: String(
                nuevoProducto.descripcion
            ).trim(),
            stock: Number(nuevoProducto.stock),
            imagenUrl: getProductImageUrl(nuevoProducto.imagenUrl) || null
        };

        if (
            !payload.codigo ||
            !payload.nombre ||
            !payload.categoria
        ) {
            setFeedback({
                type: 'error',
                message: 'Completa el código, nombre y categoría.'
            });

            return;
        }

        if (
            String(nuevoProducto.precio).trim() === '' ||
            !Number.isFinite(payload.precio) ||
            payload.precio < 0
        ) {
            setFeedback({
                type: 'error',
                message: 'Ingresa un precio válido y no negativo.'
            });

            return;
        }

        if (
            String(nuevoProducto.stock).trim() === '' ||
            !Number.isSafeInteger(payload.stock) ||
            payload.stock < 0
        ) {
            setFeedback({
                type: 'error',
                message: 'El stock debe ser un número entero no negativo.'
            });

            return;
        }

        if (String(nuevoProducto.imagenUrl ?? '').trim() && !payload.imagenUrl) {
            setFeedback({
                type: 'error',
                message: 'Ingresa una URL HTTPS válida de hasta 255 caracteres.'
            });
            return;
        }

        try {
            setSaving(true);
            setFeedback(null);

            if (editando) {
                await actualizarProducto(
                    editando.id,
                    payload
                );
            } else {
                await agregarProducto(payload);
            }

            setFeedback({
                type: 'success',
                message: editando
                    ? 'Producto actualizado correctamente.'
                    : 'Producto creado correctamente.'
            });

            cerrarFormulario();

        } catch (err) {
            setFeedback({
                type: 'error',
                message: getErrorMessage(
                    err,
                    'No fue posible guardar el producto.'
                )
            });
        } finally {
            setSaving(false);
        }
    };

    // Delete

    const handleEliminarProducto = async producto => {
        if (busy) return;

        const confirmed = window.confirm(
            `¿Estás seguro de eliminar "${producto.nombre}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(producto.id);
            setFeedback(null);

            await eliminarProducto(producto.id);

            if (editando?.id === producto.id) {
                cerrarFormulario();
            }

            setFeedback({
                type: 'success',
                message: 'Producto eliminado correctamente.'
            });

        } catch (err) {
            setFeedback({
                type: 'error',
                message: getErrorMessage(
                    err,
                    'No fue posible eliminar el producto.'
                )
            });
        } finally {
            setDeletingId(null);
        }
    };

    const indicators = [
        {
            label: 'Total productos',
            value: stats.total,
            icon: 'package',
            description: 'Productos en el catálogo'
        },
        {
            label: 'Stock total',
            value: stats.stockTotal,
            icon: 'orders',
            description: 'Unidades registradas'
        },
        {
            label: 'Precio promedio',
            value: catalog.length
                ? formatPrice(stats.averagePrice)
                : '—',
            icon: 'wallet',
            description: 'Promedio del catálogo'
        },
        {
            label: 'Categorías',
            value: stats.categories,
            icon: 'dashboard',
            description: 'Categorías registradas'
        }
    ];

    return (
        <AdminLayout
            title="Gestión de productos"
            subtitle="Administra el catálogo, precios e inventario de tu tienda."
            actions={
                <button
                    type="button"
                    className="lu-btn lu-btn-primary"
                    onClick={iniciarCreacion}
                    disabled={busy || loading || formOpen}
                >
                    <span aria-hidden="true">＋</span>
                    Nuevo producto
                </button>
            }
        >

            {/* Inventory indicators */}

            <section
                className="lu-admin-inventory-stats"
                aria-label="Indicadores de inventario"
            >
                {indicators.map(indicator => (
                    <article
                        key={indicator.label}
                        className="lu-admin-inventory-stat"
                    >
                        <div className="lu-admin-inventory-stat-top">

                            <span>{indicator.label}</span>

                            <div className="lu-admin-inventory-stat-icon">
                                <AdminIcon
                                    name={indicator.icon}
                                    size={21}
                                />
                            </div>

                        </div>

                        <strong>
                            {loading || error
                                ? '—'
                                : indicator.value}
                        </strong>

                        <small>
                            {indicator.description}
                        </small>

                    </article>
                ))}
            </section>

            {/* Feedback */}

            {feedback && (
                <div
                    className={`lu-admin-inventory-feedback ${feedback.type}`}
                    role={
                        feedback.type === 'error'
                            ? 'alert'
                            : 'status'
                    }
                >
                    <span>{feedback.message}</span>

                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        aria-label="Cerrar mensaje"
                    >
                        ×
                    </button>
                </div>
            )}

            {error && !feedback && (
                <div
                    className="lu-admin-inventory-feedback error"
                    role="alert"
                >
                    <span>{error}</span>

                    <button
                        type="button"
                        className="lu-btn lu-btn-outline"
                        onClick={cargarProductos}
                        disabled={busy || loading}
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* Product form */}

            {formOpen && (
                <section
                    className="lu-admin-panel lu-admin-inventory-form-panel"
                    ref={formRef}
                >
                    <div className="lu-admin-inventory-panel-heading">

                        <div className="lu-admin-section-heading">

                            <h2>
                                {editando
                                    ? 'Editar producto'
                                    : 'Nuevo producto'}
                            </h2>

                            <p>
                                {editando
                                    ? `Modificando ${editando.nombre}`
                                    : 'Completa la información del nuevo producto.'}
                            </p>

                        </div>

                        <button
                            type="button"
                            className="lu-admin-inventory-close"
                            onClick={cerrarFormulario}
                            disabled={busy}
                            aria-label="Cerrar formulario"
                        >
                            ×
                        </button>

                    </div>

                    <form
                        className="lu-admin-inventory-form"
                        onSubmit={handleGuardarProducto}
                        aria-busy={saving}
                    >

                        <div className="lu-admin-inventory-fields">

                            <div className="lu-admin-inventory-field">
                                <label htmlFor="inventory-code">
                                    Código *
                                </label>

                                <input
                                    id="inventory-code"
                                    name="codigo"
                                    className="lu-input"
                                    value={nuevoProducto.codigo}
                                    onChange={handleInputChange}
                                    placeholder="Ej. GAM-001"
                                    disabled={busy}
                                    required
                                />
                            </div>

                            <div className="lu-admin-inventory-field">
                                <label htmlFor="inventory-name">
                                    Nombre del producto *
                                </label>

                                <input
                                    id="inventory-name"
                                    name="nombre"
                                    className="lu-input"
                                    value={nuevoProducto.nombre}
                                    onChange={handleInputChange}
                                    placeholder="Nombre comercial"
                                    disabled={busy}
                                    required
                                />
                            </div>

                            <div className="lu-admin-inventory-field">
                                <label htmlFor="inventory-category">
                                    Categoría *
                                </label>

                                <input
                                    id="inventory-category"
                                    name="categoria"
                                    className="lu-input"
                                    list="inventory-categories"
                                    value={nuevoProducto.categoria}
                                    onChange={handleInputChange}
                                    placeholder="Selecciona o escribe"
                                    disabled={busy}
                                    required
                                />

                                <datalist id="inventory-categories">
                                    {categories.map(category => (
                                        <option
                                            key={category}
                                            value={category}
                                        />
                                    ))}
                                </datalist>
                            </div>

                            <div className="lu-admin-inventory-field">
                                <label htmlFor="inventory-price">
                                    Precio (CLP) *
                                </label>

                                <input
                                    id="inventory-price"
                                    type="number"
                                    name="precio"
                                    className="lu-input"
                                    min="0"
                                    step="any"
                                    value={nuevoProducto.precio}
                                    onChange={handleInputChange}
                                    placeholder="29990"
                                    disabled={busy}
                                    required
                                />
                            </div>

                            <div className="lu-admin-inventory-field">
                                <label htmlFor="inventory-stock">
                                    Stock *
                                </label>

                                <input
                                    id="inventory-stock"
                                    type="number"
                                    name="stock"
                                    className="lu-input"
                                    min="0"
                                    step="1"
                                    value={nuevoProducto.stock}
                                    onChange={handleInputChange}
                                    placeholder="0"
                                    disabled={busy}
                                    required
                                />
                            </div>

                            <div className="lu-admin-inventory-field full">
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

                            <div className="lu-admin-inventory-field full">
                                <label htmlFor="inventory-description">
                                    Descripción
                                </label>

                                <textarea
                                    id="inventory-description"
                                    name="descripcion"
                                    className="lu-input"
                                    rows={4}
                                    value={nuevoProducto.descripcion}
                                    onChange={handleInputChange}
                                    placeholder="Describe las características del producto..."
                                    disabled={busy}
                                />
                            </div>

                        </div>

                        <div className="lu-admin-inventory-form-actions">

                            <button
                                type="button"
                                className="lu-btn lu-btn-outline"
                                onClick={cerrarFormulario}
                                disabled={busy}
                            >
                                Cancelar
                            </button>

                            <button
                                type="submit"
                                className="lu-btn lu-btn-primary"
                                disabled={busy}
                            >
                                {saving
                                    ? 'Guardando...'
                                    : editando
                                        ? 'Guardar cambios'
                                        : 'Crear producto'}
                            </button>

                        </div>

                    </form>

                </section>
            )}

            {/* Inventory table */}

            <section className="lu-admin-panel lu-admin-inventory-list">

                <div className="lu-admin-inventory-panel-heading">

                    <div className="lu-admin-section-heading">
                        <h2>Inventario de productos</h2>

                        <p>
                            Consulta y administra los productos registrados.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="lu-btn lu-btn-outline"
                        onClick={cargarProductos}
                        disabled={busy || loading}
                    >
                        {loading ? 'Cargando...' : 'Actualizar lista'}
                    </button>

                </div>

                <div className="lu-admin-inventory-toolbar">

                    <div className="lu-admin-inventory-search">

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m16 16 5 5" />
                        </svg>

                        <input
                            type="search"
                            className="lu-input"
                            placeholder="Buscar producto..."
                            aria-label="Buscar productos"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />

                    </div>

                    <select
                        className="lu-input"
                        aria-label="Filtrar por stock"
                        value={stockFilter}
                        onChange={event =>
                            setStockFilter(event.target.value)
                        }
                    >
                        <option value="all">Todo el stock</option>
                        <option value="available">Disponible</option>
                        <option value="unavailable">Agotado</option>
                    </select>

                    <select
                        className="lu-input"
                        aria-label="Filtrar por categoría"
                        value={categoryFilter}
                        onChange={event =>
                            setCategoryFilter(event.target.value)
                        }
                    >
                        <option value="all">Todas las categorías</option>

                        {categories.map(category => (
                            <option
                                key={category}
                                value={category}
                            >
                                {category}
                            </option>
                        ))}
                    </select>

                </div>

                {!loading && (
                    <div
                        className="lu-admin-inventory-results"
                        aria-live="polite"
                    >
                        <span>
                            {filteredProducts.length} de {catalog.length} productos
                        </span>

                        {(search ||
                            stockFilter !== 'all' ||
                            categoryFilter !== 'all') && (
                            <button
                                type="button"
                                onClick={resetFilters}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                )}

                {loading ? (
                    <div
                        className="lu-admin-inventory-empty"
                        role="status"
                    >
                        <AdminIcon name="package" size={40} />
                        <h3>Cargando productos...</h3>
                        <p>Consultando el catálogo.</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="lu-admin-inventory-empty">

                        <AdminIcon name="package" size={44} />

                        <h3>
                            {error
                                ? 'No se pudo verificar el catálogo'
                                : catalog.length === 0
                                    ? 'Tu inventario está vacío'
                                    : 'No encontramos productos'}
                        </h3>

                        <p>
                            {error
                                ? 'Actualiza la lista para volver a intentarlo.'
                                : catalog.length === 0
                                    ? 'Agrega tu primer producto al catálogo.'
                                    : 'Prueba con otros términos o filtros.'}
                        </p>

                        {!error && (
                            <button
                                type="button"
                                className="lu-btn lu-btn-outline"
                                onClick={
                                    catalog.length === 0
                                        ? iniciarCreacion
                                        : resetFilters
                                }
                                disabled={busy}
                            >
                                {catalog.length === 0
                                    ? 'Nuevo producto'
                                    : 'Limpiar filtros'}
                            </button>
                        )}

                    </div>
                ) : (
                    <div
                        className="lu-admin-inventory-table-wrap"
                        role="region"
                        aria-label="Tabla de inventario"
                        tabIndex={0}
                    >
                        <table className="lu-admin-inventory-table">

                            <thead>
                                <tr>
                                    <th scope="col">Producto</th>
                                    <th scope="col">Categoría</th>
                                    <th scope="col">Precio</th>
                                    <th scope="col">Stock</th>
                                    <th scope="col">Estado</th>
                                    <th scope="col">Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredProducts.map(producto => {
                                    const stock =
                                        Number(producto.stock) || 0;

                                    return (
                                        <tr key={producto.id}>

                                            <td>
                                                <div className="lu-admin-inventory-product">

                                                    <div className="lu-admin-inventory-product-icon">
                                                        <ProductImage src={producto.imagenUrl} alt={producto.nombre}>
                                                            <AdminIcon name="package" size={22} />
                                                        </ProductImage>
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {producto.nombre}
                                                        </strong>

                                                        <small>
                                                            {producto.codigo}
                                                        </small>
                                                    </div>

                                                </div>
                                            </td>

                                            <td>
                                                <span className="lu-admin-inventory-category">
                                                    {producto.categoria || 'Sin categoría'}
                                                </span>
                                            </td>

                                            <td className="lu-admin-inventory-price">
                                                {formatPrice(producto.precio)}
                                            </td>

                                            <td>
                                                {stock} uds.
                                            </td>

                                            <td>
                                                <span
                                                    className={`lu-admin-status ${
                                                        stock > 0
                                                            ? 'available'
                                                            : 'pending'
                                                    }`}
                                                >
                                                    {stock > 0
                                                        ? 'Disponible'
                                                        : 'Agotado'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="lu-admin-inventory-row-actions">

                                                    <button
                                                        type="button"
                                                        className="lu-admin-inventory-action edit"
                                                        onClick={() =>
                                                            iniciarEdicion(producto)
                                                        }
                                                        disabled={busy}
                                                        aria-label={`Editar ${producto.nombre}`}
                                                    >
                                                        Editar
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="lu-admin-inventory-action delete"
                                                        onClick={() =>
                                                            handleEliminarProducto(producto)
                                                        }
                                                        disabled={busy}
                                                        aria-label={`Eliminar ${producto.nombre}`}
                                                    >
                                                        {deletingId === producto.id
                                                            ? 'Eliminando...'
                                                            : 'Eliminar'}
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>
                )}

            </section>

        </AdminLayout>
    );
}