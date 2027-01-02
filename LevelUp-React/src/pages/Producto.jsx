// LU_PRODUCT_IMAGES_V1

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProductos } from '../context/ProductosContext';
import { useCart } from '../context/CartContext';

import ProductImage from '../components/ProductImage';
import '../styles/catalogo.css';

const formatPrice = price =>
    new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(price);

const normalize = value =>
    String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();

export default function Producto() {
    const {
        productos,
        loading,
        error,
        cargarProductos
    } = useProductos();

    const {
        addToCart,
        getProductQuantity,
        totalItems
    } = useCart();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [sort, setSort] = useState('default');
    const [feedback, setFeedback] = useState('');

    const catalog = useMemo(() =>
        Array.isArray(productos) ? productos : [],
        [productos]
    );

    const filteredProducts = useMemo(() => {
        const query = normalize(search);

        const result = catalog.filter(product => {
            const text = normalize([
                product.nombre,
                product.codigo,
                product.descripcion
            ].join(' '));

            const stock = Number(product.stock) || 0;

            const matchesSearch = text.includes(query);

            const matchesFilter =
                filter === 'all' ||
                (filter === 'available' && stock > 0) ||
                (filter === 'unavailable' && stock <= 0);

            return matchesSearch && matchesFilter;
        });

        switch (sort) {
            case 'price-asc':
                result.sort((a, b) =>
                    Number(a.precio) - Number(b.precio)
                );
                break;

            case 'price-desc':
                result.sort((a, b) =>
                    Number(b.precio) - Number(a.precio)
                );
                break;

            case 'name':
                result.sort((a, b) =>
                    String(a.nombre).localeCompare(
                        String(b.nombre), 'es'
                    )
                );
                break;

            default:
                break;
        }

        return result;
    }, [catalog, search, filter, sort]);

    const handleAdd = product => {
        const stock = Number(product.stock) || 0;
        const quantity = getProductQuantity(product.id);

        if (quantity >= stock) {
            setFeedback('Has alcanzado el stock disponible.');
            return;
        }

        addToCart({
            ...product,
            quantity: 1
        });

        setFeedback(`${product.nombre} agregado al carrito.`);
    };

    const resetFilters = () => {
        setSearch('');
        setFilter('all');
        setSort('default');
    };

    return (
        <main className="lu-page lu-catalog">
            <div className="lu-container">

                <header className="lu-catalog-header">
                    <div>
                        <span className="lu-eyebrow">
                            Encuentra tu próximo nivel
                        </span>

                        <h1>Catálogo de productos</h1>

                        <p>
                            Explora todo lo que necesitas para
                            potenciar tu experiencia gamer.
                        </p>
                    </div>

                    <Link
                        to="/carrito"
                        className="lu-btn lu-btn-outline"
                    >
                        Mi carrito ({totalItems})
                    </Link>
                </header>

                <section
                    className="lu-catalog-toolbar"
                    aria-label="Filtros del catálogo"
                >
                    <div className="lu-catalog-search">
                        <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            aria-hidden="true"
                        >
                            <circle cx="10.5" cy="10.5" r="7" />
                            <path d="m16 16 5 5" />
                        </svg>

                        <input
                            type="search"
                            className="lu-input"
                            placeholder="Buscar productos..."
                            aria-label="Buscar productos"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <div className="lu-catalog-filters">
                        {[
                            ['all', 'Todos'],
                            ['available', 'Disponibles'],
                            ['unavailable', 'Agotados']
                        ].map(([value, label]) => (
                            <button
                                key={value}
                                type="button"
                                className={
                                    `lu-filter-chip ${
                                        filter === value
                                            ? 'is-active'
                                            : ''
                                    }`
                                }
                                aria-pressed={filter === value}
                                onClick={() => setFilter(value)}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="lu-catalog-sort">
                        <label htmlFor="catalog-sort">
                            Ordenar por
                        </label>

                        <select
                            id="catalog-sort"
                            className="lu-input"
                            value={sort}
                            onChange={event =>
                                setSort(event.target.value)
                            }
                        >
                            <option value="default">
                                Predeterminado
                            </option>
                            <option value="price-asc">
                                Menor precio
                            </option>
                            <option value="price-desc">
                                Mayor precio
                            </option>
                            <option value="name">
                                Nombre A-Z
                            </option>
                        </select>
                    </div>
                </section>

                <div
                    className="lu-catalog-feedback"
                    role="status"
                    aria-live="polite"
                >
                    {feedback}
                </div>

                {!loading && !error && (
                    <div className="lu-catalog-results">
                        <span>
                            {filteredProducts.length} de {catalog.length}
                            {' '}productos
                        </span>

                        {(search || filter !== 'all' ||
                            sort !== 'default') && (
                            <button
                                type="button"
                                className="lu-catalog-reset"
                                onClick={resetFilters}
                            >
                                Limpiar filtros
                            </button>
                        )}
                    </div>
                )}

                {loading ? (
                    <div
                        className="lu-grid lu-grid-4"
                        role="status"
                        aria-label="Cargando productos"
                    >
                        {[1, 2, 3, 4].map(item => (
                            <div
                                key={item}
                                className="lu-catalog-skeleton"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="lu-catalog-empty" role="alert">
                        <h2>No pudimos cargar el catálogo</h2>

                        <p>
                            Comprueba tu conexión e inténtalo nuevamente.
                        </p>

                        <button
                            type="button"
                            className="lu-btn lu-btn-primary"
                            onClick={cargarProductos}
                        >
                            Reintentar
                        </button>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="lu-catalog-empty">
                        <h2>
                            {catalog.length === 0
                                ? 'Próximamente nuevos productos'
                                : 'No encontramos resultados'}
                        </h2>

                        <p>
                            {catalog.length === 0
                                ? 'Estamos preparando nuestro catálogo.'
                                : 'Prueba con otra búsqueda o filtro.'}
                        </p>

                        {catalog.length > 0 && (
                            <button
                                type="button"
                                className="lu-btn lu-btn-outline"
                                onClick={resetFilters}
                            >
                                Ver todos los productos
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="lu-grid lu-grid-4">
                        {filteredProducts.map(product => {
                            const stock =
                                Number(product.stock) || 0;

                            const quantity =
                                getProductQuantity(product.id);

                            const limitReached =
                                quantity >= stock;

                            return (
                                <article
                                    key={product.id}
                                    className="lu-card lu-card-interactive lu-catalog-product"
                                >
                                    <div className="lu-catalog-visual">
                                        <ProductImage src={product.imagenUrl} alt={product.nombre}>
                                            <svg
                                                width="64"
                                                height="64"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <rect
                                                    x="2"
                                                    y="6"
                                                    width="20"
                                                    height="12"
                                                    rx="5"
                                                />
                                                <path d="M7 10v4M5 12h4M15 12h.01M19 10h.01" />
                                            </svg>
                                        </ProductImage>

                                        <span className={
                                            `lu-badge ${
                                                stock > 0
                                                    ? 'lu-badge-primary'
                                                    : 'lu-badge-danger'
                                            }`
                                        }>
                                            {stock > 0
                                                ? 'Disponible'
                                                : 'Agotado'}
                                        </span>
                                    </div>

                                    <div className="lu-catalog-product-info">
                                        <span className="lu-product-code">
                                            {product.codigo}
                                        </span>

                                        <h2>{product.nombre}</h2>

                                        <p>
                                            {product.descripcion ||
                                                'Producto LevelUp Gamer.'}
                                        </p>
                                    </div>

                                    <div className="lu-catalog-price">
                                        {formatPrice(product.precio)}
                                    </div>

                                    <div className="lu-catalog-stock">
                                        <span>
                                            Stock: {Math.max(0, stock)}
                                        </span>

                                        {quantity > 0 && (
                                            <span className="lu-text-primary">
                                                En carrito: {quantity}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        className="lu-btn lu-btn-primary lu-btn-block"
                                        disabled={limitReached}
                                        onClick={() => handleAdd(product)}
                                    >
                                        {stock <= 0
                                            ? 'Sin stock'
                                            : limitReached
                                                ? 'Stock máximo'
                                                : 'Agregar al carrito'}
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                )}

            </div>
        </main>
    );
}
