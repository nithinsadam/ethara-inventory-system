import React, { useState, useEffect } from 'react';
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle, PlusCircle, RefreshCw } from 'lucide-react';
import { request } from '../utils/api';

export default function Dashboard({ setActiveTab }) {
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    lowStockItems: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const [products, customers, orders] = await Promise.all([
        request('/api/products'),
        request('/api/customers'),
        request('/api/orders')
      ]);

      const lowStock = products.filter(p => p.stock < 5);
      
      // Calculate revenue from active orders (completed or pending)
      const revenue = orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, order) => {
          const orderTotal = order.items.reduce((itemSum, item) => itemSum + (item.price * item.quantity), 0);
          return sum + orderTotal;
        }, 0);

      setStats({
        totalProducts: products.length,
        lowStockCount: lowStock.length,
        totalCustomers: customers.length,
        totalOrders: orders.length,
        totalRevenue: revenue,
        lowStockItems: lowStock
      });
    } catch (err) {
      setError('Failed to fetch dashboard metrics: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
        <RefreshCw className="animate-spin" style={{ animation: 'spin 1.5s linear infinite', color: 'var(--accent)' }} size={32} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 600 }}>System Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Real-time inventory status and sales overview</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchStats} style={{ padding: '8px 12px' }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ padding: '16px', background: 'var(--danger-bg)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--border-radius-sm)', color: '#fda4af' }}>
          {error}
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-4">
        
        {/* Total Products */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', borderRadius: 'var(--border-radius-sm)', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)' }}>
            <Package size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Products</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px', fontFamily: 'var(--font-display)' }}>{stats.totalProducts}</h3>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px', borderLeft: stats.lowStockCount > 0 ? '4px solid var(--warning)' : '1px solid var(--glass-border)' }}>
          <div style={{ padding: '12px', borderRadius: 'var(--border-radius-sm)', background: stats.lowStockCount > 0 ? 'var(--warning-bg)' : 'rgba(255,255,255,0.05)', color: stats.lowStockCount > 0 ? 'var(--warning)' : 'var(--text-secondary)' }}>
            <AlertTriangle size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Low Stock Alert</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px', fontFamily: 'var(--font-display)', color: stats.lowStockCount > 0 ? 'var(--warning)' : 'var(--text-primary)' }}>{stats.lowStockCount}</h3>
          </div>
        </div>

        {/* Total Customers */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', borderRadius: 'var(--border-radius-sm)', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <Users size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Customers</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px', fontFamily: 'var(--font-display)' }}>{stats.totalCustomers}</h3>
          </div>
        </div>

        {/* Total Revenue */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ padding: '12px', borderRadius: 'var(--border-radius-sm)', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)' }}>
            <DollarSign size={28} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Revenue</p>
            <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '4px', fontFamily: 'var(--font-display)' }}>
              ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-3" style={{ gridTemplateColumns: '2fr 1fr' }}>
        
        {/* Low Stock Alerts Section */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle style={{ color: stats.lowStockCount > 0 ? 'var(--warning)' : 'var(--text-secondary)' }} />
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600 }}>Low Stock Alert Center</h4>
          </div>
          
          {stats.lowStockItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.15)', borderRadius: 'var(--border-radius-sm)', border: '1px dashed var(--border-color)' }}>
              <p>Excellent! All products are well stocked (5 or more items in stock).</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Product Name</th>
                    <th>Available Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.lowStockItems.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{item.sku}</td>
                      <td>{item.name}</td>
                      <td style={{ fontWeight: 600, color: item.stock === 0 ? 'var(--danger)' : 'var(--warning)' }}>{item.stock}</td>
                      <td>
                        <span className={`badge ${item.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                          {item.stock === 0 ? 'Out of Stock' : 'Low Stock'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-secondary" onClick={() => setActiveTab('products')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Action shortcuts */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600 }}>Quick Actions</h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button className="btn btn-secondary" onClick={() => setActiveTab('products')} style={{ justifyContent: 'flex-start', width: '100%', padding: '14px' }}>
              <PlusCircle size={18} style={{ color: 'var(--accent)' }} /> Add / Manage Products
            </button>
            <button className="btn btn-secondary" onClick={() => setActiveTab('customers')} style={{ justifyContent: 'flex-start', width: '100%', padding: '14px' }}>
              <Users size={18} style={{ color: 'var(--success)' }} /> Register New Customer
            </button>
            <button className="btn btn-secondary" onClick={() => setActiveTab('orders')} style={{ justifyContent: 'flex-start', width: '100%', padding: '14px' }}>
              <ShoppingCart size={18} style={{ color: 'var(--warning)' }} /> Create Customer Order
            </button>
          </div>

          <div style={{ marginTop: 'auto', background: 'rgba(99, 102, 241, 0.05)', border: '1px solid var(--accent-glow)', borderRadius: 'var(--border-radius-sm)', padding: '16px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            <strong>Did you know?</strong> Placing an order automatically deducts product inventory in real-time. If stock runs out, the order is blocked immediately!
          </div>
        </div>

      </div>

      {/* Embedded CSS animation for spinner fallback */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />

    </div>
  );
}
