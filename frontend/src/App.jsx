import React, { useState } from 'react';
import { Package, Users, ShoppingCart, LayoutDashboard, Database } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Customers from './components/Customers';
import Orders from './components/Orders';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      
      {/* Navigation Header */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 900,
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--glass-border)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
        padding: '0 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: '70px',
      }}>
        
        {/* Logo / Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Database style={{ color: 'var(--accent)' }} size={24} />
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
          }}>
            ETHARA <span className="text-gradient">AI</span>
          </h1>
          <span style={{
            fontSize: '0.65rem',
            background: 'var(--accent-glow)',
            color: 'var(--accent)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            borderRadius: '4px',
            padding: '2px 6px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginLeft: '4px'
          }}>
            v1.0
          </span>
        </div>

        {/* Tabs Menu */}
        <nav style={{ display: 'flex', gap: '8px', height: '100%', alignItems: 'center' }}>
          
          <button 
            onClick={() => setActiveTab('dashboard')}
            style={{
              background: activeTab === 'dashboard' ? 'var(--accent-glow)' : 'transparent',
              color: activeTab === 'dashboard' ? 'var(--accent)' : 'var(--text-secondary)',
              border: activeTab === 'dashboard' ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            <LayoutDashboard size={16} /> Dashboard
          </button>

          <button 
            onClick={() => setActiveTab('products')}
            style={{
              background: activeTab === 'products' ? 'var(--accent-glow)' : 'transparent',
              color: activeTab === 'products' ? 'var(--accent)' : 'var(--text-secondary)',
              border: activeTab === 'products' ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            <Package size={16} /> Products
          </button>

          <button 
            onClick={() => setActiveTab('customers')}
            style={{
              background: activeTab === 'customers' ? 'var(--accent-glow)' : 'transparent',
              color: activeTab === 'customers' ? 'var(--accent)' : 'var(--text-secondary)',
              border: activeTab === 'customers' ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            <Users size={16} /> Customers
          </button>

          <button 
            onClick={() => setActiveTab('orders')}
            style={{
              background: activeTab === 'orders' ? 'var(--accent-glow)' : 'transparent',
              color: activeTab === 'orders' ? 'var(--accent)' : 'var(--text-secondary)',
              border: activeTab === 'orders' ? '1px solid rgba(99, 102, 241, 0.2)' : '1px solid transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              borderRadius: 'var(--border-radius-sm)',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all var(--transition-fast)'
            }}
          >
            <ShoppingCart size={16} /> Orders
          </button>

        </nav>
      </header>

      {/* Main Content Body */}
      <main style={{
        flex: 1,
        padding: '40px',
        maxWidth: '1400px',
        width: '100%',
        margin: '0 auto',
      }}>
        {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
        {activeTab === 'products' && <Products />}
        {activeTab === 'customers' && <Customers />}
        {activeTab === 'orders' && <Orders />}
      </main>

      {/* Footer */}
      <footer style={{
        padding: '24px 40px',
        textAlign: 'center',
        fontSize: '0.8rem',
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border-color)',
        marginTop: 'auto',
      }}>
        &copy; {new Date().getFullYear()} ETHARA AI. All rights reserved. Simplified Inventory & Order Management System.
      </footer>

    </div>
  );
}
