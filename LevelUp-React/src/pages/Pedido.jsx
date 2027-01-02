// LU_PRODUCT_IMAGES_V1
import React, { useState } from 'react';
import {
    Link,
    useLocation,
    useNavigate
} from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductImage from '../components/ProductImage';
import '../styles/checkout.css';

const formatPrice = value =>
    new Intl.NumberFormat('es-CL', {
        style: 'currency',
        currency: 'CLP',
        maximumFractionDigits: 0
    }).format(value);

export default function Pedido() {
    const { cartItems, getTotal, totalItems } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const previous = location.state?.pedidoData;

    const [userData, setUserData] = useState({
        nombre: previous?.nombre ?? user?.nombre ?? '',
        email: previous?.email ?? user?.email ?? '',
        telefono: previous?.telefono ?? user?.telefono ?? '',
        direccion: previous?.direccion ?? '',
        notas: previous?.notas ?? ''
    });

    const [metodoEnvio, setMetodoEnvio] = useState(
        previous?.metodoEnvio || 'domicilio'
    );

    const handleInputChange = event => {
        const { name, value } = event.target;

        setUserData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = event => {
        event.preventDefault();

        if (cartItems.length === 0) return;

        const pedidoData = {
            ...userData,
            direccion: metodoEnvio === 'domicilio'
                ? userData.direccion.trim()
                : '',
            items: cartItems,
            total: getTotal(),
            moneda: 'CLP',
            metodoEnvio,
            fecha: new Date().toISOString(),
            estado: 'pendiente'
        };

        navigate('/metodo-pago', {
            state: { pedidoData }
        });
    };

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

                    <div
                        className="lu-step active"
                        aria-current="step"
                    >
                        <span>2</span>
                        Entrega
                    </div>

                    <div className="lu-step-line" />

                    <div className="lu-step">
                        <span>3</span>
                        Pago
                    </div>
                </nav>

                <div className="lu-checkout-heading">
                    <span className="lu-eyebrow">
                        Estás a un paso
                    </span>

                    <h1>Confirma tu pedido</h1>

                    <p>
                        Completa tus datos y selecciona
                        tu método de entrega.
                    </p>
                </div>

                {cartItems.length === 0 ? (
                    <section className="lu-checkout-empty">
                        <h2>Tu carrito está vacío</h2>

                        <p>
                            Agrega productos para continuar
                            con tu pedido.
                        </p>

                        <Link
                            to="/productos"
                            className="lu-btn lu-btn-primary"
                        >
                            Explorar catálogo
                        </Link>
                    </section>
                ) : (
                    <div className="lu-checkout-layout">

                        <form
                            className="lu-checkout-panel lu-checkout-form"
                            onSubmit={handleSubmit}
                        >
                            <h2>Información de entrega</h2>

                            <div className="lu-checkout-fields">
                                <div className="lu-checkout-field">
                                    <label htmlFor="pedido-nombre">
                                        Nombre completo *
                                    </label>

                                    <input
                                        id="pedido-nombre"
                                        className="lu-input"
                                        name="nombre"
                                        value={userData.nombre}
                                        onChange={handleInputChange}
                                        autoComplete="name"
                                        required
                                    />
                                </div>

                                <div className="lu-checkout-field">
                                    <label htmlFor="pedido-email">
                                        Correo electrónico *
                                    </label>

                                    <input
                                        id="pedido-email"
                                        className="lu-input"
                                        type="email"
                                        name="email"
                                        value={userData.email}
                                        onChange={handleInputChange}
                                        autoComplete="email"
                                        required
                                    />
                                </div>

                                <div className="lu-checkout-field full">
                                    <label htmlFor="pedido-telefono">
                                        Teléfono *
                                    </label>

                                    <input
                                        id="pedido-telefono"
                                        className="lu-input"
                                        type="tel"
                                        name="telefono"
                                        placeholder="+56 9 1234 5678"
                                        value={userData.telefono}
                                        onChange={handleInputChange}
                                        autoComplete="tel"
                                        required
                                    />
                                </div>
                            </div>

                            <fieldset className="lu-checkout-options">
                                <legend>Método de entrega</legend>

                                <label
                                    className={`lu-checkout-option ${
                                        metodoEnvio === 'domicilio'
                                            ? 'selected'
                                            : ''
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="metodoEnvio"
                                        value="domicilio"
                                        checked={metodoEnvio === 'domicilio'}
                                        onChange={e =>
                                            setMetodoEnvio(e.target.value)
                                        }
                                    />

                                    <span>
                                        <strong>Envío a domicilio</strong>
                                        <small>Costo por confirmar</small>
                                    </span>
                                </label>

                                <label
                                    className={`lu-checkout-option ${
                                        metodoEnvio === 'recoger'
                                            ? 'selected'
                                            : ''
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="metodoEnvio"
                                        value="recoger"
                                        checked={metodoEnvio === 'recoger'}
                                        onChange={e =>
                                            setMetodoEnvio(e.target.value)
                                        }
                                    />

                                    <span>
                                        <strong>Retiro en tienda</strong>
                                        <small>
                                            Disponibilidad por confirmar
                                        </small>
                                    </span>
                                </label>
                            </fieldset>

                            {metodoEnvio === 'domicilio' && (
                                <div className="lu-checkout-field">
                                    <label htmlFor="pedido-direccion">
                                        Dirección de entrega *
                                    </label>

                                    <input
                                        id="pedido-direccion"
                                        className="lu-input"
                                        name="direccion"
                                        value={userData.direccion}
                                        onChange={handleInputChange}
                                        autoComplete="street-address"
                                        placeholder="Calle, número y comuna"
                                        required
                                    />
                                </div>
                            )}

                            <div className="lu-checkout-field">
                                <label htmlFor="pedido-notas">
                                    Notas adicionales (opcional)
                                </label>

                                <textarea
                                    id="pedido-notas"
                                    className="lu-input"
                                    name="notas"
                                    rows="3"
                                    value={userData.notas}
                                    onChange={handleInputChange}
                                    placeholder="Indicaciones adicionales"
                                />
                            </div>

                            <div className="lu-checkout-actions">
                                <Link
                                    to="/carrito"
                                    className="lu-btn lu-btn-outline"
                                >
                                    ← Volver
                                </Link>

                                <button
                                    type="submit"
                                    className="lu-btn lu-btn-primary"
                                >
                                    Continuar al pago →
                                </button>
                            </div>
                        </form>

                        <aside className="lu-checkout-panel lu-checkout-summary">
                            <h2>Tu pedido</h2>

                            <p className="lu-checkout-muted">
                                {totalItems} unidades en tu carrito
                            </p>

                            <div className="lu-checkout-items">
                                {cartItems.map(item => (
                                    <article
                                        className="lu-checkout-item"
                                        key={item.id}
                                    >
                                        <div className="lu-checkout-product-icon">
                                            <ProductImage src={item.imagenUrl} alt={item.nombre}>
                                                <svg
                                                    width="28"
                                                    height="28"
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

                                        <div className="lu-checkout-item-info">
                                            <strong>{item.nombre}</strong>

                                            <small>
                                                Cantidad: {item.quantity}
                                            </small>
                                        </div>

                                        <strong>
                                            {formatPrice(
                                                Number(
                                                    item.precio ??
                                                    item.price ??
                                                    0
                                                ) * item.quantity
                                            )}
                                        </strong>
                                    </article>
                                ))}
                            </div>

                            <div className="lu-checkout-total">
                                <span>Total productos</span>
                                <strong>
                                    {formatPrice(getTotal())}
                                </strong>
                            </div>

                            <p className="lu-checkout-muted">
                                Los costos de entrega aún no
                                están definidos.
                            </p>

                            <Link
                                to="/carrito"
                                className="lu-checkout-link"
                            >
                                Editar carrito
                            </Link>
                        </aside>
                    </div>
                )}
            </div>
        </main>
    );
}