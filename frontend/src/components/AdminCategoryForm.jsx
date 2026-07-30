// src/components/AdminCategoryForm.jsx
import React, { useState } from 'react';

const AdminCategoryForm = () => {
  const [category, setCategory] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Category Added: ${category}`);
  };

  return (
    <div style={{ background: '#fff', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
      <h3>Add New Category</h3>
      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          placeholder="Category Name" 
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={{ padding: '8px', width: '70%' }}
        />
        <button type="submit" style={{ padding: '8px 15px', marginLeft: '10px' }}>Add</button>
      </form>
    </div>
  );
};

export default AdminCategoryForm;