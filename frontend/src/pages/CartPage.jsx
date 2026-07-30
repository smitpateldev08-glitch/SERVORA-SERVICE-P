import './CartPage.css';
import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const { state, totalPrice, removeFromCart, updateQuantity, applyCoupon, removeCoupon } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const navigate = useNavigate();

  // Price calculations
  const { subtotal, gst, platformFee, total } = totalPrice;

  const handleApplyCoupon = () => {
    if (couponInput === "SAVE100" || couponInput === "DISCOUNT100") {
      applyCoupon({ code: couponInput, discountValue: 100 });
      setCouponInput(""); 
      alert("Coupon Applied Successfully!");
    } else {
      alert("Invalid Coupon Code");
    }
  };

  // Agar cart khali hai
  if (!state.items || state.items.length === 0) {
    return (
      <div className="empty-cart" style={{ textAlign: 'center', marginTop: '50px' }}>
        <h2>Cart Khali Hai</h2>
        <button onClick={() => navigate('/')}>Shop Now</button>
      </div>
    );
  }

  return (
    <div className="cart-container" style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <h1>Shopping Cart</h1>
      
      {/* Items List Section */}
      <div className="items-list">
        {state.items.map((item) => (
          <div key={item.cartItemId} className="cart-item" style={{ marginBottom: '20px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
            <h3>{item.title}</h3>
            <p>Price: ₹{item.price}</p>
            
            <div className="quantity-controls">
              <button onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}>-</button>
              <span style={{ margin: '0 15px' }}>{item.quantity}</span>
              <button onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}>+</button>
            </div>
            
            <button onClick={() => removeFromCart(item.cartItemId)} style={{ marginTop: '10px', color: 'red' }}>
              Remove
            </button>
          </div>
        ))}
      </div>

      {/* Summary Section */}
      <div className="summary-box" style={{ marginTop: '30px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        
        {/* Coupon Section */}
        <div className="coupon-section" style={{ marginBottom: '20px' }}>
          {state.coupon ? (
            <div>
              <p>Coupon Applied: <strong>{state.coupon.code}</strong></p>
              <button onClick={removeCoupon}>Remove Coupon</button>
            </div>
          ) : (
            <div>
              <input 
                type="text" 
                placeholder="Enter Coupon Code" 
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)} 
              />
              <button onClick={handleApplyCoupon} style={{ marginLeft: '10px' }}>Apply</button>
            </div>
          )}
        </div>

        {/* Price Calculation Details */}
        <div className="price-details">
          <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
          <p>GST (18%): ₹{gst.toFixed(2)}</p>
          <p>Platform Fee: ₹{platformFee.toFixed(2)}</p>
          {state.coupon && (
            <p style={{ color: 'green' }}>Discount: -₹{state.coupon.discountValue.toFixed(2)}</p>
          )}
          <hr />
          <h3>Total: ₹{total.toFixed(2)}</h3>
        </div>

        {/* Checkout Button */}
        <button 
          className="checkout-btn" 
          style={{ width: '100%', padding: '10px', marginTop: '10px', cursor: 'pointer' }}
          onClick={() => alert("Checkout Process Initiated!")}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default CartPage;