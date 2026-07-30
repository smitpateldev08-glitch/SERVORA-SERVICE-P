import React from 'react';
import { useCart } from '../context/CartContext'; // Yahan path check kar lein

const CartSummary = () => {
  const { state, totalPrice, removeFromCart } = useCart();
  
  return (
    <div className="cart-summary">
      <h3>Aapka Cart ({state.items.length} items)</h3>
      <ul>
        {state.items.map((item) => (
          <li key={item.id || item._id}>
            {item.name} - ₹{item.price} x {item.quantity}
            <button onClick={() => removeFromCart(item.id || item._id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <h4>Grand Total: ₹{totalPrice}</h4>
    </div>
  );
};

export default CartSummary;