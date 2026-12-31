// src/context/CartContext.jsx (VERSIÓN CORREGIDA)
import React, { createContext, useState, useContext, useCallback, useMemo } from 'react';

// Crear el contexto
export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // ✅ AGREGAR ESTA FUNCIÓN: getTotal (alias para subtotal o totalWithTax)
  const getTotal = useCallback(() => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.precio || item.price || 0);
      const quantity = item.quantity || 1;
      return total + (price * quantity);
    }, 0);
  }, [cart]);

  // Función mejorada para agregar productos al carrito
  const addToCart = useCallback((product) => {
    setCart(prevCart => {
      // Verificar si el producto ya está en el carrito
      const existingProductIndex = prevCart.findIndex(item => item.id === product.id);
      
      if (existingProductIndex >= 0) {
        // Si existe, aumentar la cantidad
        const updatedCart = [...prevCart];
        const existingProduct = updatedCart[existingProductIndex];
        updatedCart[existingProductIndex] = {
          ...existingProduct,
          quantity: (existingProduct.quantity || 1) + 1,
          updatedAt: new Date().toISOString()
        };
        return updatedCart;
      } else {
        // Si no existe, agregar nuevo producto con cantidad inicial
        const newProduct = {
          ...product,
          quantity: product.quantity || 1,
          addedAt: new Date().toISOString()
        };
        return [...prevCart, newProduct];
      }
    });
  }, []);

  // Función para eliminar producto por ID
  const removeFromCart = useCallback((productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  }, []);

  // Función para actualizar cantidad de un producto
  const updateQuantity = useCallback((productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }

    setCart(prevCart => 
      prevCart.map(item => 
        item.id === productId 
          ? { ...item, quantity: newQuantity, updatedAt: new Date().toISOString() }
          : item
      )
    );
  }, [removeFromCart]);

  // Función para incrementar cantidad
  const incrementQuantity = useCallback((productId) => {
    setCart(prevCart => 
      prevCart.map(item => 
        item.id === productId 
          ? { ...item, quantity: (item.quantity || 1) + 1, updatedAt: new Date().toISOString() }
          : item
      )
    );
  }, []);

  // Función para decrementar cantidad
  const decrementQuantity = useCallback((productId) => {
    setCart(prevCart => 
      prevCart.map(item => {
        if (item.id === productId) {
          const newQuantity = (item.quantity || 1) - 1;
          if (newQuantity < 1) {
            return null;
          }
          return { ...item, quantity: newQuantity, updatedAt: new Date().toISOString() };
        }
        return item;
      }).filter(Boolean)
    );
  }, []);

  // Función para vaciar el carrito
  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Función para verificar si un producto está en el carrito
  const isInCart = useCallback((productId) => {
    return cart.some(item => item.id === productId);
  }, [cart]);

  // Calcular el total de productos (suma de cantidades)
  const totalItems = useMemo(() => {
    return cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }, [cart]);

  // Calcular el subtotal (suma de precios * cantidad)
  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.precio || item.price || 0);
      const quantity = item.quantity || 1;
      return total + (price * quantity);
    }, 0);
  }, [cart]);

  // Calcular el total con impuestos (ejemplo: 19% IVA)
  const totalWithTax = useMemo(() => {
    const taxRate = 0.19;
    return subtotal * (1 + taxRate);
  }, [subtotal]);

  // Obtener la cantidad de un producto específico
  const getProductQuantity = useCallback((productId) => {
    const product = cart.find(item => item.id === productId);
    return product ? (product.quantity || 1) : 0;
  }, [cart]);

  // Obtener estadísticas del carrito
  const cartStats = useMemo(() => ({
    totalItems,
    subtotal: subtotal.toFixed(2),
    tax: (subtotal * 0.19).toFixed(2),
    total: totalWithTax.toFixed(2),
    itemsCount: cart.length,
    isEmpty: cart.length === 0
  }), [cart.length, totalItems, subtotal, totalWithTax]);

  // Guardar carrito en localStorage
  const saveCartToLocalStorage = useCallback(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
      console.error('Error al guardar carrito en localStorage:', error);
    }
  }, [cart]);

  // Cargar carrito desde localStorage
  const loadCartFromLocalStorage = useCallback(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) {
          setCart(parsedCart);
          return true;
        }
      }
    } catch (error) {
      console.error('Error al cargar carrito desde localStorage:', error);
    }
    return false;
  }, []);

  // Persistir automáticamente
  React.useEffect(() => {
    saveCartToLocalStorage();
  }, [cart, saveCartToLocalStorage]);

  // Cargar carrito al montar
  React.useEffect(() => {
    loadCartFromLocalStorage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ AGREGAR: Alias para cartItems (compatibilidad)
  const cartItems = cart;

  // Valor del contexto
  const contextValue = useMemo(() => ({
    // ✅ AGREGAR: cartItems para compatibilidad con Pedido.js
    cartItems,        // Alias para cart
    cart,             // Original
    addToCart,
    removeFromCart,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    clearCart,
    isInCart,
    getProductQuantity,
    totalItems,
    subtotal,
    totalWithTax,
    // ✅ AGREGAR: getTotal para compatibilidad con Pedido.js
    getTotal,         // Función que necesita Pedido.js
    cartStats,
    saveCartToLocalStorage,
    loadCartFromLocalStorage
    }), [
    cartItems,
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    incrementQuantity,
    decrementQuantity,
    clearCart,
    isInCart,
    getProductQuantity,
    totalItems,
    subtotal,
    totalWithTax,
    getTotal,         // Incluir en dependencias
    cartStats,
    saveCartToLocalStorage,
    loadCartFromLocalStorage
  ]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
};

// Hook personalizado mejorado
export const useCart = () => {
  const context = useContext(CartContext);
  
  if (!context) {
    throw new Error(
      'useCart debe ser usado dentro de un CartProvider. ' +
      'Asegúrate de que tu aplicación esté envuelta con <CartProvider> en App.jsx'
    );
  }
  
  return context;
};

// Hook adicional para productos específicos
export const useCartProduct = (productId) => {
  const { cart, isInCart, getProductQuantity, updateQuantity, removeFromCart } = useCart();
  
  const product = useMemo(() => 
    cart.find(item => item.id === productId), 
    [cart, productId]
  );
  
  const quantity = useMemo(() => 
    getProductQuantity(productId), 
    [getProductQuantity, productId]
  );
  
  return {
    product,
    isInCart: isInCart(productId),
    quantity,
    updateQuantity: (newQuantity) => updateQuantity(productId, newQuantity),
    remove: () => removeFromCart(productId)
  };
};

export default CartContext;