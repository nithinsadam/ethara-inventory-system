import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, Edit2, Trash2, X, Info } from 'lucide-react';
import { request } from '../utils/api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Form fields
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    price: '',
    stock: ''
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await request('/api/products');
      setProducts(data);
    } catch (err) {
      setError('Failed to load products: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      sku: '',
      name: '',
      description: '',
      price: '',
      stock: '0'
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku,
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      stock: product.stock.toString()
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client-side validations
    if (!formData.sku.trim()) return setError('SKU is required.');
    if (!formData.name.trim()) return setError('Product name is required.');
    
    const priceVal = parseFloat(formData.price);
    if (isNaN(priceVal) || priceVal <= 0) {
      return setError('Price must be a valid number greater than 0.');
    }

    const stockVal = parseInt(formData.stock, 10);
    if (isNaN(stockVal) || stockVal < 0) {
      return setError('Stock must be a valid integer greater than or equal to 0.');
    }

    const payload = {
      sku: formData.sku.trim(),
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      price: priceVal,
      stock: stockVal
    };

    try {
      if (editingProduct) {
        // Update product stock and details
        await request(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          body: {
            name: payload.name,
            description: payload.description,
            price: payload.price,
            stock: payload.stock
          }
        });
        setSuccess(`Product '${payload.name}' updated successfully!`);
      } else {
        // Create product
        await request('/api/products', {
          method: 'POST',
          body: payload
        });
        setSuccess(`Product '${payload.name}' registered successfully!`);
      }
      
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (productId, productName) => {
    if (!window.confirm(`Are you sure you want to delete product "${productName}"?`)) return;
    setError('');
    setSuccess('');

    try {
      await request(`/api/products/${productId}`, {
        method: 'DELETE'
      });
      setSuccess(`Product "${productName}" deleted successfully.`);
      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 600 }}>Product Catalog</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Manage inventory items, SKUs, pricing and stock levels</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Add Product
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

      {/* Search Bar */}
      <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Search size={20} style={{ color: 'var(--text-secondary)' }} />
        <input 
          type="text" 
          placeholder="Search by product name or SKU..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '1rem', outline: 'none' }}
        />
      </div>

      {/* Catalog Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-secondary)' }}>Loading catalog items...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0', border: '1px dashed var(--border-color)', background: 'transparent' }}>
          <Package size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>No products found.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Try searching something else or register a new product.</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product Name</th>
                <th>Description</th>
                <th>Unit Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map(product => {
                let stockBadge = 'badge-success';
                let stockStatus = 'In Stock';
                if (product.stock === 0) {
                  stockBadge = 'badge-danger';
                  stockStatus = 'Out of Stock';
                } else if (product.stock < 5) {
                  stockBadge = 'badge-warning';
                  stockStatus = 'Low Stock';
                }

                return (
                  <tr key={product.id}>
                    <td style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--accent)' }}>{product.sku}</td>
                    <td style={{ fontWeight: 500 }}>{product.name}</td>
                    <td style={{ color: 'var(--text-secondary)', maxWidth: '250px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {product.description || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No description</span>}
                    </td>
                    <td style={{ fontWeight: 600 }}>${product.price.toFixed(2)}</td>
                    <td style={{ fontWeight: 600 }}>{product.stock}</td>
                    <td>
                      <span className={`badge ${stockBadge}`}>{stockStatus}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button className="btn btn-secondary btn-icon" onClick={() => openEditModal(product)} title="Edit Stock & Product">
                          <Edit2 size={15} />
                        </button>
                        <button className="btn btn-secondary btn-icon btn-danger" onClick={() => handleDelete(product.id, product.name)} title="Delete Product">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Overlay for Add/Edit */}
      {showModal && (
        <div className="overlay animate-fade-in">
          <div className="modal-content card" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 600 }}>
                {editingProduct ? 'Edit Product stock' : 'Register New Product'}
              </h3>
              <button 
                onClick={() => setShowModal(false)} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">SKU (Stock Keeping Unit)</label>
                <input 
                  type="text" 
                  name="sku" 
                  className="form-input" 
                  placeholder="e.g., PROD-001" 
                  value={formData.sku} 
                  onChange={handleInputChange} 
                  disabled={!!editingProduct} // Cannot change SKU once registered
                  required 
                />
                {editingProduct && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Info size={12} /> SKUs are unique identifiers and cannot be updated.
                  </p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input 
                  type="text" 
                  name="name" 
                  className="form-input" 
                  placeholder="e.g., Wireless Mouse" 
                  value={formData.name} 
                  onChange={handleInputChange} 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea 
                  name="description" 
                  className="form-input" 
                  placeholder="Brief description of the product..." 
                  value={formData.description} 
                  onChange={handleInputChange} 
                  rows={3} 
                />
              </div>

              <div className="grid grid-cols-2" style={{ gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Unit Price ($)</label>
                  <input 
                    type="number" 
                    name="price" 
                    className="form-input" 
                    placeholder="0.00" 
                    step="0.01" 
                    min="0.01"
                    value={formData.price} 
                    onChange={handleInputChange} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input 
                    type="number" 
                    name="stock" 
                    className="form-input" 
                    placeholder="0" 
                    min="0"
                    value={formData.stock} 
                    onChange={handleInputChange} 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
