import React, {
  createContext,
  useState,
  useContext,
  useCallback,
  useMemo,
  useEffect
} from 'react';

export const CartContext = createContext();

const STORAGE_KEY = 'cart';

// VALIDATION HELPERS

const getValidQuantity = value => {
  if (
    typeof value !== 'number' &&
    typeof value !== 'string'
  ) {
    return null;
  }

  if (String(value).trim() === '') return null;

  const quantity = Number(value);

  return Number.isSafeInteger(quantity) && quantity >= 0
    ? quantity
    : null;
};

const getValidStock = value => {
  return getValidQuantity(value) ?? 0;
};

const getValidPrice = product => {
  const value = product.precio ?? product.price;

  if (
    value == null ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0
    ? price
    : null;
};

const normalizeCart = items => {
  if (!Array.isArray(items)) return [];

  const products = new Map();

  items.forEach(item => {
    if (!item || item.id == null) return;

    const stock = getValidStock(item.stock);
    const price = getValidPrice(item);

    const quantity = getValidQuantity(
      item.quantity ?? item.cantidad ?? 1
    );

    if (
      stock === 0 ||
      price === null ||
      quantity === null ||
      quantity === 0
    ) {
      return;
    }

    const previous = products.get(item.id);

    const validQuantity = Math.min(
      (previous?.quantity ?? 0) + quantity,
      stock
    );

    products.set(item.id, {
      ...item,
      stock,
      precio: price,
      quantity: validQuantity,
      cantidad: validQuantity
    });
  });

  return Array.from(products.values());
};

// STORAGE

const readStoredCart = () => {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);

    if (!savedCart) return [];

    return normalizeCart(JSON.parse(savedCart));
  } catch (error) {
    console.error('Error al recuperar el carrito:', error);
    return [];
  }
};

// PROVIDER

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(readStoredCart);

  // ADD PRODUCT

  const addToCart = useCallback(product => {
    if (!product || product.id == null) return;

    const stock = getValidStock(product.stock);
    const price = getValidPrice(product);

    const requestedQuantity = getValidQuantity(
      product.quantity ?? 1
    );

    if (
      stock === 0 ||
      price === null ||
      requestedQuantity === null ||
      requestedQuantity === 0
    ) {
      return;
    }

    setCart(prevCart => {
      const existingProduct = prevCart.find(
        item => item.id === product.id
      );

      const now = new Date().toISOString();

      if (existingProduct) {
        const quantity = Math.min(
          existingProduct.quantity + requestedQuantity,
          stock
        );

        return prevCart.map(item =>
          item.id === product.id
            ? {
                ...item,
                ...product,
                stock,
                precio: price,
                quantity,
                cantidad: quantity,
                addedAt: item.addedAt ?? now,
                updatedAt: now
              }
            : item
        );
      }

      const quantity = Math.min(
        requestedQuantity,
        stock
      );

      return [
        ...prevCart,
        {
          ...product,
          stock,
          precio: price,
          quantity,
          cantidad: quantity,
          addedAt: now
        }
      ];
    });
  }, []);

  // REMOVE PRODUCT

  const removeFromCart = useCallback(productId => {
    setCart(prevCart =>
      prevCart.filter(item => item.id !== productId)
    );
  }, []);

  // UPDATE QUANTITY

  const updateQuantity = useCallback(
    (productId, newQuantity) => {
      const quantity = getValidQuantity(newQuantity);

      if (quantity === null) return;

      if (quantity === 0) {
        removeFromCart(productId);
        return;
      }

      setCart(prevCart =>
        prevCart.map(item => {
          if (item.id !== productId) return item;

          const stock = getValidStock(item.stock);

          if (stock === 0) return item;

          const validQuantity = Math.min(
            quantity,
            stock
          );

          return {
            ...item,
            quantity: validQuantity,
            cantidad: validQuantity,
            updatedAt: new Date().toISOString()
          };
        })
      );
    },
    [removeFromCart]
  );

  // INCREMENT QUANTITY

  const incrementQuantity = useCallback(productId => {
    setCart(prevCart =>
      prevCart.map(item => {
        if (item.id !== productId) return item;

        const stock = getValidStock(item.stock);

        if (item.quantity >= stock) return item;

        const quantity = item.quantity + 1;

        return {
          ...item,
          quantity,
          cantidad: quantity,
          updatedAt: new Date().toISOString()
        };
      })
    );
  }, []);

  // DECREMENT QUANTITY

  const decrementQuantity = useCallback(productId => {
    setCart(prevCart =>
      prevCart
        .map(item => {
          if (item.id !== productId) return item;

          const quantity = item.quantity - 1;

          if (quantity < 1) return null;

          return {
            ...item,
            quantity,
            cantidad: quantity,
            updatedAt: new Date().toISOString()
          };
        })
        .filter(Boolean)
    );
  }, []);

  // CLEAR CART

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // PRODUCT QUERIES

  const isInCart = useCallback(
    productId =>
      cart.some(item => item.id === productId),
    [cart]
  );

  const getProductQuantity = useCallback(
    productId => {
      const product = cart.find(
        item => item.id === productId
      );

      return product?.quantity ?? 0;
    },
    [cart]
  );

  // TOTALS

  const totalItems = useMemo(() => {
    return cart.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [cart]);

  const subtotal = useMemo(() => {
    return cart.reduce((total, item) => {
      const price = getValidPrice(item) ?? 0;

      return total + price * item.quantity;
    }, 0);
  }, [cart]);

  const getTotal = useCallback(
    () => subtotal,
    [subtotal]
  );

  // Legacy compatibility.
  // Do not add extra taxes to checkout prices.

  const totalWithTax = subtotal;

  const cartStats = useMemo(() => ({
    totalItems,
    subtotal: subtotal.toFixed(2),
    tax: '0.00',
    total: totalWithTax.toFixed(2),
    itemsCount: cart.length,
    isEmpty: cart.length === 0
  }), [
    cart.length,
    totalItems,
    subtotal,
    totalWithTax
  ]);

  // PERSISTENCE

  const saveCartToLocalStorage = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cart)
      );
    } catch (error) {
      console.error(
        'Error al guardar el carrito:',
        error
      );
    }
  }, [cart]);

  const loadCartFromLocalStorage = useCallback(() => {
    try {
      const savedCart = localStorage.getItem(
        STORAGE_KEY
      );

      if (!savedCart) return false;

      const parsedCart = JSON.parse(savedCart);

      if (!Array.isArray(parsedCart)) return false;

      setCart(normalizeCart(parsedCart));

      return true;
    } catch (error) {
      console.error(
        'Error al cargar el carrito:',
        error
      );

      return false;
    }
  }, []);

  useEffect(() => {
    saveCartToLocalStorage();
  }, [saveCartToLocalStorage]);

  // LEGACY COMPATIBILITY

  const cartItems = useMemo(
    () =>
      cart.map(item => ({
        ...item,
        cantidad: item.quantity
      })),
    [cart]
  );

  // CONTEXT VALUE

  const contextValue = useMemo(() => ({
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
    getTotal,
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
    getTotal,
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

// CUSTOM HOOK

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      'useCart debe ser usado dentro de un CartProvider.'
    );
  }

  return context;
};

// PRODUCT HOOK

export const useCartProduct = productId => {
  const {
    cart,
    isInCart,
    getProductQuantity,
    updateQuantity,
    removeFromCart
  } = useCart();

  const product = useMemo(
    () => cart.find(item => item.id === productId),
    [cart, productId]
  );

  const quantity = useMemo(
    () => getProductQuantity(productId),
    [getProductQuantity, productId]
  );

  return {
    product,
    isInCart: isInCart(productId),
    quantity,
    updateQuantity: newQuantity =>
      updateQuantity(productId, newQuantity),
    remove: () => removeFromCart(productId)
  };
};

export default CartContext;