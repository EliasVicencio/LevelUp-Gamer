import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const Pedido = () => {
  // Eliminamos clearCart de la destructuración ya que no se usa
  const { cartItems, getTotal } = useContext(CartContext);
  const [userData, setUserData] = useState({
    nombre: '',
    direccion: '',
    telefono: '',
    email: '',
    notas: ''
  });
  const [metodoEnvio, setMetodoEnvio] = useState('domicilio');
  const navigate = useNavigate();

  useEffect(() => {
    // Cargar datos del usuario si está logueado
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      setUserData(prev => ({
        ...prev,
        nombre: user.nombre || '',
        email: user.email || ''
      }));
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    const pedidoData = {
      ...userData,
      items: cartItems,
      total: getTotal(),
      metodoEnvio,
      fecha: new Date().toISOString(),
      estado: 'pendiente'
    };

    // Guardar en localStorage
    const pedidos = JSON.parse(localStorage.getItem('pedidos')) || [];
    pedidos.push(pedidoData);
    localStorage.setItem('pedidos', JSON.stringify(pedidos));

    // Redirigir a método de pago
    navigate('/metodo-pago', { state: { pedidoData } });
  };

  if (cartItems.length === 0) {
    return (
      <div className="pedido-container">
        <h2>Tu Pedido</h2>
        <p>No hay productos en el carrito</p>
        <button onClick={() => navigate('/productos')}>Ir a Productos</button>
      </div>
    );
  }

  return (
    <div className="pedido-container">
      <h2>Confirmar Pedido</h2>
      
      <div className="pedido-content">
        <div className="resumen-pedido">
          <h3>Resumen del Pedido</h3>
          {cartItems.map(item => (
            <div key={item.id} className="pedido-item">
              <img src={item.imagen} alt={item.nombre} />
              <div>
                <h4>{item.nombre}</h4>
                <p>Cantidad: {item.cantidad}</p>
                <p>Precio: ${item.precio * item.cantidad}</p>
              </div>
            </div>
          ))}
          <div className="total">
            <h3>Total: ${getTotal()}</h3>
          </div>
        </div>

        <form className="formulario-pedido" onSubmit={handleSubmit}>
          <h3>Información de Entrega</h3>
          
          <div className="form-group">
            <label>Nombre completo *</label>
            <input
              type="text"
              name="nombre"
              value={userData.nombre}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Dirección *</label>
            <input
              type="text"
              name="direccion"
              value={userData.direccion}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Teléfono *</label>
            <input
              type="tel"
              name="telefono"
              value={userData.telefono}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={userData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Método de Envío</label>
            <div className="metodo-envio">
              <label>
                <input
                  type="radio"
                  value="domicilio"
                  checked={metodoEnvio === 'domicilio'}
                  onChange={(e) => setMetodoEnvio(e.target.value)}
                />
                Envío a domicilio (+$5.00)
              </label>
              <label>
                <input
                  type="radio"
                  value="recoger"
                  checked={metodoEnvio === 'recoger'}
                  onChange={(e) => setMetodoEnvio(e.target.value)}
                />
                Recoger en tienda
              </label>
            </div>
          </div>

          <div className="form-group">
            <label>Notas adicionales</label>
            <textarea
              name="notas"
              value={userData.notas}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <button type="submit" className="btn-continuar">
            Continuar al Pago
          </button>
        </form>
      </div>
    </div>
  );
};

export default Pedido;