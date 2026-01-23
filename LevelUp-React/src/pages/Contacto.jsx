import React, { useState } from "react";
import { contactoService } from "../services/ContactoService";

export default function Contacto() {
  const [values, setValues] = useState({
    nombre: "",
    email: "",
    telefono: "",
    mensaje: ""
  });

  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  // Maneja el cambio en los inputs
  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((err) => ({ ...err, [name]: "" }));
    if (sent) setSent(false);
  };

  // Validación del formulario
  const validate = () => {
    const newErrors = {};
    
    if (!values.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio";
    }
    
    if (!values.email.trim()) {
      newErrors.email = "El email es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(values.email)) {
      newErrors.email = "El email no es válido";
    }
    
    if (!values.mensaje.trim()) {
      newErrors.mensaje = "El mensaje es obligatorio";
    } else if (values.mensaje.trim().length < 10) {
      newErrors.mensaje = "El mensaje debe tener al menos 10 caracteres";
    }
    
    return newErrors;
  };

  // ✅ ACTUALIZADO: Envío del formulario con mejor manejo de errores
  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const validationErrors = validate();
    
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading(false);
      return;
    }

    try {
      await contactoService.enviarMensaje(values);
      setSent(true);
      setValues({ nombre: "", email: "", telefono: "", mensaje: "" });
      setErrors({});
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
      setErrors({ submit: error.message || "Error al enviar el mensaje. Intenta nuevamente." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="container my-5" style={{ maxWidth: 560 }}>
      <h1>Contacto</h1>
      <p className="text-muted">¿Tienes alguna pregunta o sugerencia? ¡Nos encantaría escucharte!</p>

      <form onSubmit={onSubmit} noValidate>
        {/* Campo Nombre */}
        <div className="mb-3">
          <label className="form-label">Nombre *</label>
          <input
            className={`form-control ${errors.nombre ? 'is-invalid' : ''}`}
            name="nombre"
            value={values.nombre}
            onChange={onChange}
            disabled={loading}
            placeholder="Tu nombre completo"
          />
          {errors.nombre && (
            <div className="invalid-feedback">{errors.nombre}</div>
          )}
        </div>

        {/* Campo Email */}
        <div className="mb-3">
          <label className="form-label">Email *</label>
          <input
            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
            type="email"
            name="email"
            value={values.email}
            onChange={onChange}
            disabled={loading}
            placeholder="tu@email.com"
          />
          {errors.email && (
            <div className="invalid-feedback">{errors.email}</div>
          )}
        </div>

        {/* Campo Teléfono (opcional) */}
        <div className="mb-3">
          <label className="form-label">Teléfono (opcional)</label>
          <input
            className="form-control"
            type="tel"
            name="telefono"
            value={values.telefono}
            onChange={onChange}
            placeholder="+56912345678"
            disabled={loading}
          />
        </div>

        {/* Campo Mensaje */}
        <div className="mb-3">
          <label className="form-label">Mensaje *</label>
          <textarea
            className={`form-control ${errors.mensaje ? 'is-invalid' : ''}`}
            rows="4"
            name="mensaje"
            value={values.mensaje}
            onChange={onChange}
            disabled={loading}
            placeholder="Escribe tu mensaje aquí..."
          />
          {errors.mensaje && (
            <div className="invalid-feedback">{errors.mensaje}</div>
          )}
        </div>

        {/* Error general */}
        {errors.submit && (
          <div className="alert alert-danger">{errors.submit}</div>
        )}

        {/* Botón de envío */}
        <button 
          className="btn btn-primary w-100" 
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Enviando...
            </>
          ) : (
            'Enviar Mensaje'
          )}
        </button>

        {/* Mensaje de éxito */}
        {sent && (
          <div className="alert alert-success mt-3">
            <strong>¡Mensaje enviado correctamente!</strong><br />
            Te contactaremos a la brevedad. Gracias por escribirnos.
          </div>
        )}
      </form>
    </section>
  );
}