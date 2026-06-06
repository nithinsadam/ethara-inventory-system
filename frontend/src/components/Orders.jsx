import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Trash2, Eye, X, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { request } from '../utils/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // UI states
  const [showModal, setShowModal] = useState(false);
  const [expandedOrders, setExpandedOrders] = useState({});

  // Form states
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([
    { product_id: '', quantity: 1, availableStock: 0, price: 0 }
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersData, productsData, customersData] = await Promise.all([
        request('/api/orders'),
        request('/api/products'),
        request('/api/customers')
      ]);
      setOrders(ordersData);
      setProducts(productsData);
      setCustomers(customersData);
    } catch (err) {
      setError('Failed to fetch data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleExpandOrder = (id) => {
    setExpandedOrders(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleOpenModal = () => {
    setSelectedCustomerId('');
    setOrderItems([{ product_id: '', quantity: 1, availableStock: 0, price: 0 }]);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  // Order item dynamic rows management
  const handleItemChange = (index, field, value) => {
    const updated = [...orderItems];
    
    if (field === 'product_id') {
      const prodId = parseInt(value, 10);
      const product = products.find(p => p.id === prodId);
      
      updated[index] = {
        ...updated[index],
        product_id: value,
        price: product ? product.price : 0,
        availableStock: product ? product.stock : 0,
        quantity: 1 // Reset quantity to 1 on product change
      };
    } else if (field === 'quantity') {
      updated[index] = {
        ...updated[index],
        quantity: parseInt(value, 10) || 1
      };
    }

    setOrderItems(updated);
  };

  const addOrderItemRow = () => {
    setOrderItems(prev => [
      ...prev,
      { product_id: '', quantity: 1, availableStock: 0, price: 0 }
    ]);
  };

  const removeOrderItemRow = (index) => {
    if (orderItems.length === 1) return;
    setOrderItems(prev => prev.filter((_, i) => i !== index));
  };

  // Calculations
  const calculateOrderTotal = () => {
    return orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const getSingleOrderTotal = (order) => {
    return order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  // Inline validations for placing orders
  const isFormValid = () => {
    if (!selectedCustomerId) return false;
    if (orderItems.length === 0) return false;
    
    // Check if any product is unselected
    const hasUnselected = orderItems.some(item => !item.product_id);
    if (hasUnselected) return false;

    // Check if any row has insufficient stock
    const hasInsufficientStock = orderItems.some(item => item.quantity > item.availableStock);
    if (hasInsufficientStock) return false;

    // Check for duplicate products in selection
    const productIds = orderItems.map(item => item.product_id);
    const uniqueIds = new Set(productIds);
    if (productIds.length !== uniqueIds.size) return false;

    return true;
  };

  // Check if a specific product is already selected in another row
  const isProductSelected = (productId, currentIndex) => {
    if (!productId) return false;
    return orderItems.some((item, index) => item.product_id === productId && index !== currentIndex);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isFormValid()) {
      setError('Please resolve all validation errors in the form before submitting.');
      return;
    }

    const payload = {
      customer_id: parseInt(selectedCustomerId, 10),
      items: orderItems.map(item => ({
        product_id: parseInt(item.product_id, 10),
        quantity: item.quantity
      }))
    };

    try {
      await request('/api/orders', {
        method: 'POST',
        body: payload
      });
      
      setSuccess('Order placed successfully! Stock levels updated.');
      setShowModal(false);
      fetchData(); // Reload both orders and refreshed product stock levels
    } catch (err) {
      setError('Order placement failed: ' + err.message);
    }
  };

  // Update order status (Cancel / Complete)
  const handleUpdateStatus = async (orderId, newStatus) => {
    setError('');
    setSuccess('');
    try {
      await request(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        body: { status: newStatus }
      });
      setSuccess(`Order status updated to "${newStatus}".`);
      fetchData(); // Reload to refresh grid & stock totals
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 600 }}>Order Management</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Track sales, dispatch orders, check inventory status, and process cancellations</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenModal}>
          <Plus size={18} /> Place New Order
        </button>
      </div>

      {/* Message Banners */}
      {success && (
        <div style={{ padding: '12px 16px', background: 'var(--success-bg)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: 'var(--border-radius-sm)', color: '#a7f3d0' }}>
          {success}
        </div>
      )}
      {error && (
        <div style={{ padding: '12px 16px', background: 'var(--danger-bg)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--border-radius-sm)', color: '#fda4af' }}>
          {error}
        </div>
      )}

      {/* Orders List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-secondary)' }}>Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0', border: '1px dashed var(--border-color)', background: 'transparent' }}>
          <ShoppingCart size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>No orders placed yet.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Create an order to test transaction stock checks and reductions.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {orders.map(order => {
            const isExpanded = !!expandedOrders[order.id];
            const total = getSingleOrderTotal(order);
            
            let statusBadge = 'badge-warning';
            if (order.status === 'completed') statusBadge = 'badge-success';
            if (order.status === 'cancelled') statusBadge = 'badge-danger';

            return (
              <div key={order.id} className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Order Summary Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order ID</span>
                      <h4 style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 600, color: 'var(--accent)' }}>#ORD-{order.id.toString().padStart(4, '0')}</h4>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Customer</span>
                      <p style={{ fontWeight: 500 }}>{order.customer.name} ({order.customer.email})</p>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date Placed</span>
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{new Date(order.created_at).toLocaleString()}</p>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Value</span>
                      <p style={{ fontWeight: 600, color: order.status === 'cancelled' ? 'var(--text-muted)' : 'var(--text-primary)' }}>${total.toFixed(2)}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className={`badge ${statusBadge}`}>{order.status}</span>
                    
                    {/* Status Actions */}
                    {order.status === 'pending' && (
                      <>
                        <button className="btn btn-secondary" onClick={() => handleUpdateStatus(order.id, 'completed')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                          Complete
                        </button>
                        <button className="btn btn-secondary btn-danger" onClick={() => handleUpdateStatus(order.id, 'cancelled')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                          Cancel
                        </button>
                      </>
                    )}
                    {order.status === 'cancelled' && (
                      <button className="btn btn-secondary" onClick={() => handleUpdateStatus(order.id, 'pending')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                        Re-Open
                      </button>
                    )}
                    {order.status === 'completed' && (
                      <button className="btn btn-secondary btn-danger" onClick={() => handleUpdateStatus(order.id, 'cancelled')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                        Cancel & Restock
                      </button>
                    )}

                    <button className="btn btn-secondary btn-icon" onClick={() => toggleExpandOrder(order.id)}>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>
                </div>

                {/* Expanded Details Row */}
                {isExpanded && (
                  <div className="animate-fade-in" style={{ padding: '16px', background: 'rgba(0,0,0,0.15)', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)', marginTop: '4px' }}>
                    <h5 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '12px' }}>Order Line Items</h5>
                    <div className="table-container" style={{ background: 'transparent', border: 'none' }}>
                      <table style={{ background: 'transparent' }}>
                        <thead>
                          <tr style={{ background: 'transparent' }}>
                            <th style={{ background: 'transparent', padding: '8px 12px' }}>SKU</th>
                            <th style={{ background: 'transparent', padding: '8px 12px' }}>Product</th>
                            <th style={{ background: 'transparent', padding: '8px 12px' }}>Unit Price</th>
                            <th style={{ background: 'transparent', padding: '8px 12px' }}>Quantity</th>
                            <th style={{ background: 'transparent', padding: '8px 12px', textAlign: 'right' }}>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {order.items.map(item => (
                            <tr key={item.id}>
                              <td style={{ fontFamily: 'monospace', color: 'var(--accent)', padding: '10px 12px' }}>{item.product.sku}</td>
                              <td style={{ padding: '10px 12px' }}>{item.product.name}</td>
                              <td style={{ padding: '10px 12px' }}>${item.price.toFixed(2)}</td>
                              <td style={{ padding: '10px 12px', fontWeight: 600 }}>{item.quantity}</td>
                              <td style={{ padding: '10px 12px', textAlign: 'right', fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* Modal for Place New Order */}
      {showModal && (
        <div className="overlay animate-fade-in">
          <div className="modal-content card" style={{ maxWidth: '750px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 600 }}>
                Place New Customer Order
              </h3>
              <button 
                onClick={() => setShowModal(false)} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              
              {/* Customer Selector */}
              <div className="form-group">
                <label className="form-label">Select Customer</label>
                <select 
                  className="form-select" 
                  value={selectedCustomerId} 
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  required
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </div>

              {/* Items Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Order Items</label>
                  <button type="button" className="btn btn-secondary" onClick={addOrderItemRow} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                    + Add Product Row
                  </button>
                </div>

                {orderItems.map((item, index) => {
                  const isDup = isProductSelected(item.product_id, index);
                  const isStockInsufficient = item.product_id && item.quantity > item.availableStock;

                  return (
                    <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '6px', background: 'rgba(0, 0, 0, 0.1)', padding: '12px', borderRadius: 'var(--border-radius-sm)', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                        
                        {/* Product selector */}
                        <div style={{ flex: '2', minWidth: '200px' }}>
                          <select 
                            className="form-select"
                            value={item.product_id}
                            onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                            required
                          >
                            <option value="">-- Select Product --</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>
                                {p.name} (${p.price.toFixed(2)} - Stock: {p.stock})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity input */}
                        <div style={{ width: '90px' }}>
                          <input 
                            type="number" 
                            className="form-input" 
                            min="1" 
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                            disabled={!item.product_id}
                            required
                          />
                        </div>

                        {/* Price Preview */}
                        <div style={{ width: '80px', fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                          ${item.price.toFixed(2)} ea
                        </div>

                        {/* Subtotal */}
                        <div style={{ width: '90px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          ${(item.price * item.quantity).toFixed(2)}
                        </div>

                        {/* Delete Row button */}
                        <button 
                          type="button" 
                          className="btn btn-secondary btn-icon btn-danger" 
                          onClick={() => removeOrderItemRow(index)}
                          disabled={orderItems.length === 1}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Warning Labels */}
                      {isDup && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 500, marginTop: '4px' }}>
                          <AlertCircle size={14} /> Warning: This product is already selected in another row.
                        </div>
                      )}
                      
                      {isStockInsufficient && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 500, marginTop: '4px' }}>
                          <AlertCircle size={14} /> Insufficient Stock! Only {item.availableStock} items are available in inventory.
                        </div>
                      )}

                      {item.product_id && !isStockInsufficient && item.availableStock < 5 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--warning)', fontSize: '0.8rem', fontWeight: 500, marginTop: '4px' }}>
                          <AlertCircle size={14} /> Low Stock Warning: Only {item.availableStock} items left in stock.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Total Summary Footer */}
              <div style={{ borderTop: '1px solid var(--border-color)', padding: '20px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600 }}>Total Order Value:</h4>
                <span style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                  ${calculateOrderTotal().toFixed(2)}
                </span>
              </div>

              {/* Footer actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={!isFormValid()}
                  style={{ opacity: isFormValid() ? 1 : 0.5, cursor: isFormValid() ? 'pointer' : 'not-allowed' }}
                >
                  Place Order
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
