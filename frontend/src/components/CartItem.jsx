import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

const CartItem = ({ item }) => {
  const { removeItem, updateQuantity } = useContext(CartContext);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', borderBottom: '1px solid #ccc', padding: '10px 0' }}>
      {/* Item Image */}
      <img src={item.image} alt={item.name} style={{ width: '80px', height: '80px', objectFit: 'cover' }} />

      {/* Item Details */}
      <div style={{ flex: 1 }}>
        <h4>{item.name}</h4>
        <p>Price: ₹{item.price}</p>
      </div>

      {/* Quantity Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
        <span>{item.quantity}</span>
        <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
      </div>

      {/* Item Total */}
      <p>Total: ₹{item.price * item.quantity}</p>

      {/* Remove Button */}
      <button 
        onClick={() => removeItem(item.id)} 
        style={{ backgroundColor: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}
      >
        Remove
      </button>
    </div>
  );
};

export default CartItem;