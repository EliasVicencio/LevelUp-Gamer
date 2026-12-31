import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { contactoService } from '../services/ContactoService';
import '../styles/contacto.css';

const initialValues = {
    nombre: '',
    email: '',
    telefono: '',
    mensaje: ''
};

function ContactIcon({ name, size = 24 }) {
    const icons = {
        mail: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </>
        ),
        message: (
            <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2.2-4.4A8.5 8.5 0 1 1 21 11.5Z" />
        ),
        package: (
            <>
                <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
                <path d="m3 8 9 5 9-5M12 13v8" />
            </>
        ),
        headset: (
            <>
                <path d="M3 14v-3a9 9 0 0 1 18 0v3" />
                <rect x="3" y="11" width="4" height="7" rx="2" />
                <rect x="17" y="11" width="4" height="7" rx="2" />
                <path d="M19 18c0 2-3 3-7 3" />
            </>
        ),
        send: (
            <>
                <path d="m22 2-7 20-4-9-9-4 20-7Z" />
                <path d="M22 2 11 13" />
            </>
        ),
        check: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m8 12 3 3 5-6" />
            </>
        ),
        alert: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4M12 16h.01" />
            </>
        ),
        arrow: (
            <path d="M4 12h16m-6-6 6 6-6 6" />
        )
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {icons[name]}
        </svg>
    );
}

const topics = [
    {
        icon: 'package',
        title: 'Productos y disponibilidad',
        description: 'Consultas sobre nuestro catálogo y stock.'
    },
    {
        icon: 'headset',
        title: 'Soporte y asistencia',
        description: 'Ayuda relacionada con tu experiencia en la plataforma.'
    },
    {
        icon: 'message',
        title: 'Sugerencias y comentarios',
        description: 'Comparte tus ideas para mejorar LevelUp Gamer.'
    }
];

export default function Contacto() {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);

    const onChange = (event) => {
        const { name, value } = event.target;

        setValues(previous => ({
            ...previous,
            [name]: value
        }));

        setErrors(previous => ({
            ...previous,
            [name]: '',
            submit: ''
        }));

        setSent(false);
    };

    const validate = () => {
        const newErrors = {};

        if (!values.nombre.trim()) {
            newErrors.nombre = 'El nombre es obligatorio.';
        }

        if (!values.email.trim()) {
            newErrors.email = 'El correo electrónico es obligatorio.';
        } else if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
            newErrors.email = 'Ingresa un correo electrónico válido.';
        }

        if (!values.mensaje.trim()) {
            newErrors.mensaje = 'El mensaje es obligatorio.';
        } else if (values.mensaje.trim().length < 10) {
            newErrors.mensaje =
                'El mensaje debe tener al menos 10 caracteres.';
        }

        return newErrors;
    };

    const onSubmit = async (event) => {
        event.preventDefault();

        if (loading) return;

        setSent(false);

        const validationErrors = validate();

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);

            const firstField = Object.keys(validationErrors)[0];

            document
                .getElementById(`contact-${firstField}`)
                ?.focus();

            return;
        }

        setLoading(true);
        setErrors({});

        try {
            await contactoService.enviarMensaje({
                nombre: values.nombre.trim(),
                email: values.email.trim().toLowerCase(),
                telefono: values.telefono.trim(),
                mensaje: values.mensaje.trim()
            });

            setSent(true);
            setValues({ ...initialValues });
        } catch (error) {
            console.error('Contact submission error:', error);

            const message = error.message;

            setErrors({
                submit:
                    message && message !== '[object Object]'
                        ? message
                        : 'No pudimos enviar tu mensaje. Intenta nuevamente.'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="lu-page lu-contact">
            <div className="lu-container">

                <div className="lu-contact-heading">
                    <span className="lu-eyebrow">
                        ESTAMOS PARA AYUDARTE
                    </span>

                    <h1>Contacto</h1>

                    <p>
                        Conecta con LevelUp Gamer. Queremos conocer
                        tus preguntas, ideas y sugerencias.
                    </p>
                </div>

                <div className="lu-contact-layout">

                    <aside className="lu-contact-info">

                        <div className="lu-contact-intro">

                            <div className="lu-contact-main-icon">
                                <ContactIcon name="headset" size={38} />
                            </div>

                            <span className="lu-eyebrow">
                                LEVELUP SUPPORT
                            </span>

                            <h2>
                                Tu experiencia importa.
                            </h2>

                            <p>
                                Estamos aquí para ayudarte a resolver
                                tus dudas y mejorar tu experiencia gamer.
                            </p>

                        </div>

                        <div className="lu-contact-topics">

                            <h3>¿En qué podemos ayudarte?</h3>

                            {topics.map(topic => (
                                <article
                                    key={topic.title}
                                    className="lu-contact-topic"
                                >
                                    <div className="lu-contact-topic-icon">
                                        <ContactIcon name={topic.icon} />
                                    </div>

                                    <div>
                                        <h4>{topic.title}</h4>
                                        <p>{topic.description}</p>
                                    </div>
                                </article>
                            ))}

                        </div>

                        <Link
                            to="/productos"
                            className="lu-btn lu-btn-outline"
                        >
                            Explorar catálogo
                            <ContactIcon name="arrow" size={18} />
                        </Link>

                    </aside>

                    <section className="lu-contact-panel">

                        <div className="lu-contact-panel-heading">

                            <div className="lu-contact-topic-icon">
                                <ContactIcon name="mail" size={26} />
                            </div>

                            <h2>Envíanos un mensaje</h2>

                            <p>
                                Completa el formulario para ponerte
                                en contacto con nosotros.
                            </p>

                            <small>
                                Los campos marcados con * son obligatorios.
                            </small>

                        </div>

                        <form
                            onSubmit={onSubmit}
                            noValidate
                            aria-busy={loading}
                            className="lu-contact-form"
                        >

                            <div className="lu-contact-field">

                                <label
                                    className="lu-label"
                                    htmlFor="contact-nombre"
                                >
                                    Nombre completo *
                                </label>

                                <input
                                    id="contact-nombre"
                                    className="lu-input"
                                    name="nombre"
                                    type="text"
                                    autoComplete="name"
                                    value={values.nombre}
                                    onChange={onChange}
                                    disabled={loading}
                                    placeholder="Tu nombre completo"
                                    required
                                    aria-invalid={Boolean(errors.nombre)}
                                    aria-describedby={
                                        errors.nombre
                                            ? 'contact-nombre-error'
                                            : undefined
                                    }
                                />

                                {errors.nombre && (
                                    <span
                                        id="contact-nombre-error"
                                        className="lu-contact-error"
                                    >
                                        {errors.nombre}
                                    </span>
                                )}

                            </div>

                            <div className="lu-contact-field">

                                <label
                                    className="lu-label"
                                    htmlFor="contact-email"
                                >
                                    Correo electrónico *
                                </label>

                                <input
                                    id="contact-email"
                                    className="lu-input"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={values.email}
                                    onChange={onChange}
                                    disabled={loading}
                                    placeholder="tu@email.com"
                                    required
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={
                                        errors.email
                                            ? 'contact-email-error'
                                            : undefined
                                    }
                                />

                                {errors.email && (
                                    <span
                                        id="contact-email-error"
                                        className="lu-contact-error"
                                    >
                                        {errors.email}
                                    </span>
                                )}

                            </div>

                            <div className="lu-contact-field">

                                <label
                                    className="lu-label"
                                    htmlFor="contact-telefono"
                                >
                                    Teléfono
                                    <span className="lu-contact-optional">
                                        Opcional
                                    </span>
                                </label>

                                <input
                                    id="contact-telefono"
                                    className="lu-input"
                                    name="telefono"
                                    type="tel"
                                    autoComplete="tel"
                                    value={values.telefono}
                                    onChange={onChange}
                                    disabled={loading}
                                    placeholder="+56 9 1234 5678"
                                />

                            </div>

                            <div className="lu-contact-field">

                                <label
                                    className="lu-label"
                                    htmlFor="contact-mensaje"
                                >
                                    Mensaje *
                                </label>

                                <textarea
                                    id="contact-mensaje"
                                    className="lu-input"
                                    name="mensaje"
                                    rows={6}
                                    value={values.mensaje}
                                    onChange={onChange}
                                    disabled={loading}
                                    placeholder="Cuéntanos cómo podemos ayudarte..."
                                    required
                                    minLength={10}
                                    aria-invalid={Boolean(errors.mensaje)}
                                    aria-describedby={
                                        errors.mensaje
                                            ? 'contact-mensaje-error contact-mensaje-hint'
                                            : 'contact-mensaje-hint'
                                    }
                                />

                                <small
                                    id="contact-mensaje-hint"
                                    className="lu-contact-hint"
                                >
                                    Mínimo 10 caracteres.
                                </small>

                                {errors.mensaje && (
                                    <span
                                        id="contact-mensaje-error"
                                        className="lu-contact-error"
                                    >
                                        {errors.mensaje}
                                    </span>
                                )}

                            </div>

                            {errors.submit && (
                                <div
                                    className="lu-contact-alert is-error"
                                    role="alert"
                                >
                                    <ContactIcon name="alert" />

                                    <div>
                                        <strong>No se pudo enviar</strong>
                                        <p>{errors.submit}</p>
                                    </div>
                                </div>
                            )}

                            <button
                                className="lu-btn lu-btn-primary lu-contact-submit"
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span
                                            className="lu-contact-spinner"
                                            aria-hidden="true"
                                        />
                                        Enviando mensaje...
                                    </>
                                ) : (
                                    <>
                                        Enviar mensaje
                                        <ContactIcon name="send" size={19} />
                                    </>
                                )}
                            </button>

                            <div role="status" aria-live="polite">
                                {sent && (
                                    <div className="lu-contact-alert is-success">
                                        <ContactIcon name="check" />

                                        <div>
                                            <strong>
                                                ¡Mensaje enviado correctamente!
                                            </strong>

                                            <p>
                                                Gracias por contactar con
                                                LevelUp Gamer.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                        </form>

                    </section>

                </div>

            </div>
        </main>
    );
}