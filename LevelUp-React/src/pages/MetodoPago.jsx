import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/checkout.css';

const formatPrice = value =>
    new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(value);

const paymentMethods = [
    {
        id: 'tarjeta',
        name: 'Tarjeta de crédito',
        description: 'Próxima integración',
        icon: 'card'
    },
    {
        id: 'paypal',
        name: 'PayPal',
        description: 'Próxima integración',
        icon: 'wallet'
    },
    {
        id: 'transferencia',
        name: 'Transferencia bancaria',
        description: 'Próxima integración',
        icon: 'bank'
    }
];

function PaymentIcon({ type }) {
    return (
        <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {type === 'card' && (
                <>
                    <rect
                        x="2"
                        y="5"
                        width="20"
                        height="14"
                        rx="3"
                    />
                    <path d="M2 10h20M6 15h4" />
                </>
            )}

            {type === 'wallet' && (
                <>
                    <rect
                        x="3"
                        y="5"
                        width="18"
                        height="15"
                        rx="3"
                    />
                    <path d="M3 8V5l13-3v3M16 12h5v4h-5z" />
                </>
            )}

            {type === 'bank' && (
                <>
                    <path d="M3 9h18L12 3 3 9z" />
                    <path d="M5 11v7M10 11v7M14 11v7M19 11v7M3 21h18" />
                </>
            )}
        </svg>
    );
}

export default function MetodoPago() {
    const location = useLocation();
    const pedidoData = location.state?.pedidoData;

    const [selectedMethod, setSelectedMethod] = useState(
        'tarjeta'
    );

    const hasPedido =
        Array.isArray(pedidoData?.items) &&
        pedidoData.items.length > 0;

    return (
        <main className="lu-page lu-checkout">
            <div className="lu-container">

                <nav
                    className="lu-checkout-steps"
                    aria-label="Progreso de compra"
                >
                    <Link
                        to="/carrito"
                        className="lu-step completed"
                    >
                        <span>✓</span>
                        Carrito
                    </Link>

                    <div className="lu-step-line completed" />

                    <Link
                        to="/pedido"
                        state={{ pedidoData }}
                        className="lu-step completed"
                    >
                        <span>✓</span>
                        Entrega
                    </Link>

                    <div className="lu-step-line completed" />

                    <div
                        className="lu-step active"
                        aria-current="step"
                    >
                        <span>3</span>
                        Pago
                    </div>
                </nav>

                <div className="lu-checkout-heading">
                    <span className="lu-eyebrow">
                        Último paso
                    </span>

                    <h1>Método de pago</h1>

                    <p>
                        Revisa tu pedido y selecciona
                        tu método preferido.
                    </p>
                </div>

                {!hasPedido ? (
                    <section className="lu-checkout-empty">
                        <h2>No hay un pedido disponible</h2>

                        <p>
                            Completa los datos de entrega
                            para continuar.
                        </p>

                        <Link
                            to="/pedido"
                            className="lu-btn lu-btn-primary"
                        >
                            Volver al pedido
                        </Link>
                    </section>
                ) : (
                    <div className="lu-checkout-layout">

                        <section className="lu-checkout-panel">
                            <fieldset className="lu-checkout-options">
                                <legend>Selecciona cómo pagar</legend>

                                {paymentMethods.map(method => (
                                    <label
                                        key={method.id}
                                        className={`lu-checkout-option ${
                                            selectedMethod === method.id
                                                ? 'selected'
                                                : ''
                                        }`}
                                    >
                                        <PaymentIcon type={method.icon} />

                                        <span>
                                            <strong>{method.name}</strong>
                                            <small>
                                                {method.description}
                                            </small>
                                        </span>

                                        <input
                                            type="radio"
                                            name="metodoPago"
                                            value={method.id}
                                            checked={
                                                selectedMethod === method.id
                                            }
                                            onChange={e =>
                                                setSelectedMethod(
                                                    e.target.value
                                                )
                                            }
                                        />
                                    </label>
                                ))}
                            </fieldset>

                            <div className="lu-checkout-notice">
                                <strong>Modo demostración</strong>

                                <p>
                                    La integración de pagos todavía
                                    no está disponible. No se realizarán
                                    cobros ni se solicitarán datos bancarios.
                                </p>
                            </div>

                            <div className="lu-checkout-actions">
                                <Link
                                    to="/pedido"
                                    state={{ pedidoData }}
                                    className="lu-btn lu-btn-outline"
                                >
                                    ← Volver
                                </Link>

                                <button
                                    type="button"
                                    className="lu-btn lu-btn-primary"
                                    disabled
                                >
                                    Pago no disponible
                                </button>
                            </div>
                        </section>

                        <aside className="lu-checkout-panel lu-checkout-summary">
                            <h2>Resumen del pedido</h2>

                            <div className="lu-checkout-items">
                                {pedidoData.items.map(item => {
                                    const quantity =
                                        item.quantity ??
                                        item.cantidad ??
                                        1;

                                    return (
                                        <article
                                            className="lu-checkout-item compact"
                                            key={item.id}
                                        >
                                            <div className="lu-checkout-item-info">
                                                <strong>
                                                    {item.nombre}
                                                </strong>

                                                <small>
                                                    Cantidad: {quantity}
                                                </small>
                                            </div>

                                            <strong>
                                                {formatPrice(
                                                    Number(
                                                        item.precio ??
                                                        item.price ??
                                                        0
                                                    ) * quantity
                                                )}
                                            </strong>
                                        </article>
                                    );
                                })}
                            </div>

                            <div className="lu-checkout-delivery">
                                <strong>Método de entrega</strong>

                                <span>
                                    {pedidoData.metodoEnvio === 'domicilio'
                                        ? 'Envío a domicilio'
                                        : 'Retiro en tienda'}
                                </span>
                            </div>

                            <div className="lu-checkout-total">
                                <span>Total productos</span>

                                <strong>
                                    {formatPrice(pedidoData.total)}
                                </strong>
                            </div>

                            <p className="lu-checkout-muted">
                                No incluye costos de entrega
                                pendientes de confirmar.
                            </p>
                        </aside>

                    </div>
                )}
            </div>
        </main>
    );
}