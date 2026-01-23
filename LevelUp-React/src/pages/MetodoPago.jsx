import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const MetodoPago = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { pedidoData } = location.state || {};

  return (
    <div className="container mt-4">
      <h1>💳 Método de Pago</h1>
      {pedidoData ? (
        <div className="card p-4">
          <h3>Resumen del pedido:</h3>
          <p>Total: <strong>${pedidoData.total}</strong></p>
          <p>Productos: {pedidoData.items?.length || 0}</p>
          
          <h4 className="mt-4">Selecciona método de pago:</h4>
          <div className="mt-3">
            <button className="btn btn-primary me-2 mb-2">Tarjeta de Crédito</button>
            <button className="btn btn-success me-2 mb-2">PayPal</button>
            <button className="btn btn-warning me-2 mb-2">Transferencia Bancaria</button>
          </div>
        </div>
      ) : (
        <div className="alert alert-warning">
          No hay datos del pedido. Por favor, realiza un pedido primero.
        </div>
      )}
      <button className="btn btn-secondary mt-3" onClick={() => navigate('/')}>
        Volver al inicio
      </button>
    </div>
  );
};

export default MetodoPago;