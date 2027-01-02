// LU_PRODUCT_IMAGES_V1

import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import '../styles/carrito.css';

const formatPrice = value =>
    new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(value);

export default function Carrito() {
    const {
        cart,
        totalItems,
        subtotal,
        incrementQuantity,
        decrementQuantity,
        removeFromCart,
        clearCart
    } = useCart();

    const handleClear = () => {
        if (window.confirm('¿Quieres vaciar tu carrito?')) {
            clearCart();
        }
    };

    return (
        <main className="lu-page lu-cart">
            <div className="lu-container">

                <div className="lu-cart-heading">
                    <span className="lu-eyebrow">
                        Tu próximo nivel
                    </span>

                    <h1>Mi carrito</h1>

                    <p>
                        Revisa tus productos antes de continuar.
                    </p>
                </div>

                {cart.length === 0 ? (
                    <section className="lu-cart-empty">
                        <div className="lu-cart-empty-icon">
                            <svg
                                width="48"
                                height="48"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M3 3h2l3 13h11l3-10H6" />
                                <circle cx="9" cy="21" r="1" />
                                <circle cx="19" cy="21" r="1" />
                            </svg>
                        </div>

                        <h2>Tu carrito está vacío</h2>

                        <p>
                            Descubre nuestro catálogo y encuentra
                            tu próximo producto gamer.
                        </p>

                        <Link
                            to="/productos"
                            className="lu-btn lu-btn-primary"
                        >
                            Explorar catálogo
                        </Link>
                    </section>
                ) : (
                    <div className="lu-cart-layout">

                        <section
                            className="lu-cart-products"
                            aria-label="Productos del carrito"
                        >
                            {cart.map(item => {
                                const quantity = item.quantity;
                                const price = Number(
                                    item.precio ?? item.price ?? 0
                                );

                                const stock = Number(item.stock);

                                const canIncrease =
                                    Number.isFinite(stock) &&
                                    quantity < stock;

                                return (
                                    <article
                                        key={item.id}
                                        className="lu-cart-item"
                                    >
                                        <div className="lu-cart-visual">
                                            <ProductImage src={item.imagenUrl} alt={item.nombre}>
                                                <svg
                                                    width="42"
                                                    height="42"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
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
                                        </div>

                                        <div className="lu-cart-info">
                                            <span className="lu-cart-code">
                                                {item.codigo}
                                            </span>

                                            <h2>{item.nombre}</h2>

                                            <p>
                                                {formatPrice(price)}
                                                {' '}/ unidad
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            className="lu-cart-remove"
                                            aria-label={`Eliminar ${item.nombre}`}
                                            onClick={() =>
                                                removeFromCart(item.id)
                                            }
                                        >
                                            <svg
                                                width="20"
                                                height="20"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
                                            </svg>
                                        </button>

                                        <div className="lu-cart-item-bottom">
                                            <div className="lu-cart-quantity">
                                                <button
                                                    type="button"
                                                    aria-label={`Disminuir cantidad de ${item.nombre}`}
                                                    onClick={() =>
                                                        decrementQuantity(item.id)
                                                    }
                                                >
                                                    −
                                                </button>

                                                <span>{quantity}</span>

                                                <button
                                                    type="button"
                                                    aria-label={`Aumentar cantidad de ${item.nombre}`}
                                                    disabled={!canIncrease}
                                                    onClick={() =>
                                                        incrementQuantity(item.id)
                                                    }
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <div className="lu-cart-item-total">
                                                {formatPrice(price * quantity)}
                                            </div>
                                        </div>

                                        {Number.isFinite(stock) &&
                                            quantity >= stock && (
                                                <small className="lu-cart-stock">
                                                    {quantity > stock
                                                        ? 'Cantidad superior al stock registrado'
                                                        : 'Stock máximo alcanzado'}
                                                </small>
                                            )}
                                    </article>
                                );
                            })}

                            <div className="lu-cart-actions">
                                <Link to="/productos">
                                    ← Seguir comprando
                                </Link>

                                <button
                                    type="button"
                                    onClick={handleClear}
                                >
                                    Vaciar carrito
                                </button>
                            </div>
                        </section>

                        <aside className="lu-cart-summary">
                            <h2>Resumen del pedido</h2>

                            <div className="lu-cart-summary-row">
                                <span>Productos</span>
                                <strong>{totalItems}</strong>
                            </div>

                            <div className="lu-cart-summary-row">
                                <span>Subtotal</span>
                                <strong>
                                    {formatPrice(subtotal)}
                                </strong>
                            </div>

                            <div className="lu-cart-divider" />

                            <span className="lu-cart-total-label">
                                Total productos
                            </span>

                            <div className="lu-cart-total">
                                {formatPrice(subtotal)}
                            </div>

                            <Link
                                to="/pedido"
                                className="lu-btn lu-btn-primary lu-btn-block"
                            >
                                Continuar pedido
                            </Link>

                            <p className="lu-cart-note">
                                Revisa los datos de tu pedido
                                antes de finalizar.
                            </p>
                        </aside>

                    </div>
                )}

            </div>
        </main>
    );
}
