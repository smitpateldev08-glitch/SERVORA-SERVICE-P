import React, { createContext, useReducer, useContext, useEffect, useMemo } from 'react';

const CartContext = createContext(null);

const CART_STORAGE_KEY = "servora_cart";

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART':
      return { 
        ...state, 
        items: [...state.items, { ...action.payload, cartItemId: crypto.randomUUID() }] 
      };

    case 'REMOVE_FROM_CART':
      return { 
        ...state, 
        items: state.items.filter(item => item.cartItemId !== action.payload) 
      };

    case 'UPDATE_QUANTITY':
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(item => item.cartItemId !== action.payload.cartItemId)
        };
      }
      return {
        ...state,
        items: state.items.map(item =>
          item.cartItemId === action.payload.cartItemId 
            ? { ...item, quantity: action.payload.quantity } 
            : item
        )
      };

    case 'CLEAR_CART':
      return { items: [], coupon: null };

    case 'APPLY_COUPON':
      return { ...state, coupon: action.payload };

    case 'REMOVE_COUPON':
      return { ...state, coupon: null };

    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const initializer = () => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : { items: [], coupon: null };
    } catch {
      return { items: [], coupon: null };
    }
  };

  const [state, dispatch] = useReducer(cartReducer, { items: [], coupon: null }, initializer);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  // Updated totalPrice logic (with GST and Platform Fee)
  const totalPrice = useMemo(() => {
    const subtotal = state.items.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
    
    const gst = subtotal * 0.18;
    const platformFee = 20;
    
    let total = subtotal + gst + platformFee;
    
    if (state.coupon?.discountValue) {
      total = Math.max(0, total - state.coupon.discountValue);
    }
    
    return { subtotal, gst, platformFee, total };
  }, [state.items, state.coupon]);

  const actions = useMemo(() => ({
    addToCart: (item) => dispatch({ type: 'ADD_TO_CART', payload: item }),
    removeFromCart: (cartItemId) => dispatch({ type: 'REMOVE_FROM_CART', payload: cartItemId }),
    updateQuantity: (cartItemId, quantity) => dispatch({ type: 'UPDATE_QUANTITY', payload: { cartItemId, quantity } }),
    clearCart: () => dispatch({ type: 'CLEAR_CART' }),
    applyCoupon: (coupon) => dispatch({ type: 'APPLY_COUPON', payload: coupon }),
    removeCoupon: () => dispatch({ type: 'REMOVE_COUPON' }),
  }), []);

  const value = useMemo(() => ({
    state,
    totalPrice, // Ab ye ek object return karega
    ...actions
  }), [state, totalPrice, actions]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};