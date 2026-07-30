import React from 'react';
import { Link, Outlet } from 'react-router-dom';

const AdminLayout = () => {
  // Styles object for better organization
  const styles = {
    container: { 
      display: 'flex', 
      minHeight: '100vh',
      fontFamily: 'sans-serif' 
    },
    sidebar: { 
      width: '250px', 
      background: '#1f2937', 
      color: 'white', 
      padding: '20px' 
    },
    content: { 
      flex: 1, 
      padding: '20px', 
      background: '#f9fafb' 
    },
    navLink: { 
      color: '#d1d5db', 
      display: 'block', 
      padding: '12px', 
      textDecoration: 'none', 
      borderRadius: '8px', 
      marginBottom: '5px',
      transition: 'all 0.3s ease'
    }
  };

  return (
    <div style={styles.container}>
      {/* Sidebar Section */}
      <aside style={styles.sidebar}>
        <h2 style={{ marginBottom: '20px', fontSize: '1.25rem', textAlign: 'center' }}>
          Admin Panel
        </h2>
        <nav>
          <Link to="/admin/dashboard" style={styles.navLink}>Dashboard</Link>
          <Link to="/admin/categories" style={styles.navLink}>Manage Categories</Link>
          <Link to="/admin/services" style={styles.navLink}>Manage Services</Link>
          <Link to="/admin/users" style={styles.navLink}>Users</Link>
          <Link to="/admin/create-service" style={styles.navLink}>Create Service</Link>
        </nav>
      </aside>

      {/* Main Content Area - Yahan Outlet ka use hoga */}
      <main style={styles.content}>
        <Outlet /> 
      </main>
    </div>
  );
};

export default AdminLayout;