import React, { useState, useEffect } from 'react';
import { Users, Plus, Search, Edit2, Trash2, X, Mail, Phone, User } from 'lucide-react';
import { request } from '../utils/api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);

  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await request('/api/customers');
      setCustomers(data);
    } catch (err) {
      setError('Failed to load customers: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openAddModal = () => {
    setEditingCustomer(null);
    setFormData({
      name: '',
      email: '',
      phone: ''
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone || ''
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Client side validation
    if (!formData.name.trim()) return setError('Name is required.');
    if (!formData.email.trim()) return setError('Email is required.');

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim() || null
    };

    try {
      if (editingCustomer) {
        await request(`/api/customers/${editingCustomer.id}`, {
          method: 'PUT',
          body: payload
        });
        setSuccess(`Customer "${payload.name}" updated successfully.`);
      } else {
        await request('/api/customers', {
          method: 'POST',
          body: payload
        });
        setSuccess(`Customer "${payload.name}" registered successfully.`);
      }
      
      setShowModal(false);
      fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (customerId, customerName) => {
    if (!window.confirm(`Are you sure you want to delete customer "${customerName}"?`)) return;
    setError('');
    setSuccess('');

    try {
      await request(`/api/customers/${customerId}`, {
        method: 'DELETE'
      });
      setSuccess(`Customer "${customerName}" was deleted.`);
      fetchCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredCustomers = customers.filter(customer => 
    customer.name.toLowerCase().includes(search.toLowerCase()) ||
    customer.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 600 }}>Customer Directory</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Register customers, manage contact details and track database emails</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={18} /> Register Customer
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
          placeholder="Search by customer name or email..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', width: '100%', fontSize: '1rem', outline: 'none' }}
        />
      </div>

      {/* Customers List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-secondary)' }}>Loading customers...</div>
      ) : filteredCustomers.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 0', border: '1px dashed var(--border-color)', background: 'transparent' }}>
          <Users size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>No customers found.</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Add a new customer to get started.</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email Address</th>
                <th>Phone Number</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map(customer => (
                <tr key={customer.id}>
                  <td style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px', borderBottom: 'none' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '0.9rem' }}>
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                    {customer.name}
                  </td>
                  {/* Note: the parent td has no border in nested layout, but tables have border-bottom on td elements. To respect table design, we override the display: 'flex' element and keep td border */}
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Mail size={14} style={{ color: 'var(--text-muted)' }} /> {customer.email}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Phone size={14} style={{ color: 'var(--text-muted)' }} /> 
                      {customer.phone || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not provided</span>}
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button className="btn btn-secondary btn-icon" onClick={() => openEditModal(customer)} title="Edit Customer Details">
                        <Edit2 size={15} />
                      </button>
                      <button className="btn btn-secondary btn-icon btn-danger" onClick={() => handleDelete(customer.id, customer.name)} title="Delete Customer">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal for Add/Edit */}
      {showModal && (
        <div className="overlay animate-fade-in">
          <div className="modal-content card" style={{ maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 600 }}>
                {editingCustomer ? 'Update Customer Details' : 'Register Customer'}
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
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-secondary)' }} />
                  <input 
                    type="text" 
                    name="name" 
                    className="form-input" 
                    style={{ paddingLeft: '44px' }}
                    placeholder="John Doe" 
                    value={formData.name} 
                    onChange={handleInputChange} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-secondary)' }} />
                  <input 
                    type="email" 
                    name="email" 
                    className="form-input" 
                    style={{ paddingLeft: '44px' }}
                    placeholder="john@example.com" 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number (Optional)</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={16} style={{ position: 'absolute', left: '16px', top: '15px', color: 'var(--text-secondary)' }} />
                  <input 
                    type="text" 
                    name="phone" 
                    className="form-input" 
                    style={{ paddingLeft: '44px' }}
                    placeholder="+1 (555) 123-4567" 
                    value={formData.phone} 
                    onChange={handleInputChange} 
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingCustomer ? 'Save Changes' : 'Register Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
