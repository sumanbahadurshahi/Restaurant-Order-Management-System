import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('restaurant_cart');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (e) {
        console.error('Failed to parse cart storage', e);
        setCart([]);
      }
    }
  }, []);

  // Save cart to localStorage when cart changes
  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('restaurant_cart', JSON.stringify(newCart));
  };

  const addToCart = (foodItem, quantity = 1) => {
    const existingIndex = cart.findIndex((item) => item.id === foodItem.id);
    if (existingIndex > -1) {
      const newCart = [...cart];
      newCart[existingIndex].quantity += quantity;
      saveCart(newCart);
    } else {
      const newCart = [
        ...cart,
        {
          id: foodItem.id,
          name: foodItem.name || foodItem.food_name, // Support both formats
          price: Number(foodItem.price),
          image: foodItem.image || foodItem.food_image,
          quantity: quantity,
        },
      ];
      saveCart(newCart);
    }
  };

  const removeFromCart = (id) => {
    const newCart = cart.filter((item) => item.id !== id);
    saveCart(newCart);
  };

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    const newCart = cart.map((item) =>
      item.id === id ? { ...item, quantity: Number(quantity) } : item
    );
    saveCart(newCart);
  };

  const clearCart = () => {
    saveCart([]);
  };

  // Calculations
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartTax = Math.round(cartSubtotal * 0.1); // 10% tax rounded
  const deliveryFee = cartSubtotal > 0 ? 50 : 0; // Flat delivery fee if cart not empty
  const cartTotal = cartSubtotal + cartTax + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartSubtotal,
        cartTax,
        deliveryFee,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
