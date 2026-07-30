import React, { useState } from 'react';

const AdminServiceForm = () => {
  // State management for all fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Yahan validation add kar sakte ho
    if (!name || !price) {
      alert("Please fill all fields!");
      return;
    }

    const newService = { name, price: parseFloat(price), isFeatured };
    
    console.log("Saving to Database:", newService);
    alert(`Service "${name}" added successfully!`);
    
    // Form reset
    setName('');
    setPrice('');
    setIsFeatured(false);
  };

  return (
    <div style={{ 
      background: '#fff', 
      padding: '25px', 
      borderRadius: '12px', 
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)', 
      maxWidth: '400px',
      margin: '20px auto'
    }}>
      <h3 style={{ marginTop: '0', color: '#333' }}>Add New Service</h3>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Service Name</label>
          <input 
            type="text" 
            placeholder="e.g. Web Development" 
            value={name}
            onChange={(e) => setName(e.target.value)} 
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Price ($)</label>
          <input 
            type="number" 
            placeholder="e.g. 500" 
            value={price}
            onChange={(e) => setPrice(e.target.value)} 
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
            <input 
              type="checkbox" 
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)} 
              style={{ marginRight: '10px', transform: 'scale(1.2)' }}
            />
            Mark as Featured Service
          </label>
        </div>

        <button 
          type="submit" 
          style={{ 
            width: '100%', 
            padding: '12px', 
            background: '#007bff', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: 'pointer',
            fontSize: '16px' 
          }}
        >
          Add Service
        </button>
      </form>
    </div>
  );
};

export default AdminServiceForm;