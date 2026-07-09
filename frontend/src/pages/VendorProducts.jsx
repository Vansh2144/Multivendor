import React, { useState, useEffect } from 'react';
import { PackageOpen, Plus, Pencil, Trash, X, Save, Eye } from 'lucide-react';

export default function VendorProducts({ token, onPreviewProduct }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal control
  const [isOpen, setIsOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');
  
  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [formError, setFormError] = useState('');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const fetchVendorProducts = async () => {
    setLoading(true);
    try {
      // Get products filter by vendor
      const meRes = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const meData = await meRes.json();
      if (!meRes.ok) throw new Error(meData.error || 'Failed to authenticate');

      const vendorId = meData.user.vendorProfile.id;
      const res = await fetch(`/api/products?vendorId=${vendorId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch your inventory');
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchVendorProducts();
  }, [token]);

  const openAddModal = () => {
    setIsEdit(false);
    setFormError('');
    setTitle('');
    setCategory('Electronics');
    setPrice('');
    setStock('');
    setDescription('');
    setImageUrl('');
    setIsOpen(true);
  };

  const openEditModal = (prod) => {
    setIsEdit(true);
    setFormError('');
    setSelectedProductId(prod.id);
    setTitle(prod.title);
    setCategory(prod.category);
    setPrice(prod.price.toString());
    setStock(prod.stock.toString());
    setDescription(prod.description);
    setImageUrl(prod.images && prod.images.length > 0 ? prod.images[0].imageUrl : '');
    setIsOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSubmitting(true);

    const url = isEdit ? `/api/products/${selectedProductId}` : '/api/products';
    const method = isEdit ? 'PUT' : 'POST';
    const payload = {
      title,
      category,
      price: parseFloat(price),
      stock: parseInt(stock),
      description,
      imageUrls: imageUrl ? [imageUrl] : []
    };

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit form');

      setIsOpen(false);
      fetchVendorProducts();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (prodId) => {
    if (!window.confirm('Are you sure you want to delete this product from your inventory?')) return;
    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete product');
      fetchVendorProducts();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="skeleton" style={{ height: '50px', borderRadius: '4px' }}></div>
        <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-heading)' }}>📦 Product Inventory</h1>
        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} /> Add New Product
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <PackageOpen size={48} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
          <h2 style={{ fontSize: '1.5rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>Your inventory is empty</h2>
          <p style={{ marginBottom: '1.5rem' }}>Start by listing your first product to display on MultiMart.</p>
          <button className="btn btn-primary" onClick={openAddModal}>
            Add Product
          </button>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '1.5rem', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                <th style={{ padding: '0.8rem 0.5rem' }}>Preview</th>
                <th style={{ padding: '0.8rem 0.5rem' }}>Product Title</th>
                <th style={{ padding: '0.8rem 0.5rem' }}>Category</th>
                <th style={{ padding: '0.8rem 0.5rem' }}>Price</th>
                <th style={{ padding: '0.8rem 0.5rem' }}>Stock Status</th>
                <th style={{ padding: '0.8rem 0.5rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(prod => {
                const img = prod.images && prod.images.length > 0 ? prod.images[0].imageUrl : '';
                return (
                  <tr key={prod.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '0.925rem' }}>
                    {/* Thumbnail */}
                    <td style={{ padding: '0.8rem 0.5rem' }}>
                      {img && (
                        <div style={{ width: '50px', height: '50px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                          <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      )}
                    </td>

                    {/* Title */}
                    <td style={{ padding: '0.8rem 0.5rem', fontWeight: 600, color: '#FFFFFF' }}>{prod.title}</td>

                    {/* Category */}
                    <td style={{ padding: '0.8rem 0.5rem' }}>
                      <span className="badge badge-info" style={{ textTransform: 'none' }}>{prod.category}</span>
                    </td>

                    {/* Price */}
                    <td style={{ padding: '0.8rem 0.5rem', fontWeight: 500 }}>₹{prod.price.toLocaleString()}</td>

                    {/* Stock */}
                    <td style={{ padding: '0.8rem 0.5rem' }}>
                      {prod.stock === 0 ? (
                        <span className="badge badge-danger" style={{ fontSize: '0.65rem' }}>Out of stock</span>
                      ) : prod.stock <= 5 ? (
                        <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Low stock: {prod.stock}</span>
                      ) : (
                        <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>In Stock: {prod.stock}</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '0.8rem 0.5rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-secondary btn-icon" 
                          style={{ width: '32px', height: '32px' }}
                          onClick={() => onPreviewProduct(prod.id)}
                          title="Preview Product Detail"
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          className="btn btn-secondary btn-icon" 
                          style={{ width: '32px', height: '32px' }}
                          onClick={() => openEditModal(prod)}
                          title="Edit Inventory Item"
                        >
                          <Pencil size={14} />
                        </button>
                        <button 
                          className="btn btn-danger btn-icon" 
                          style={{ width: '32px', height: '32px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)' }}
                          onClick={() => handleDelete(prod.id)}
                          title="Delete Product"
                        >
                          <Trash size={14} />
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

      {/* Add/Edit Modal */}
      {isOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '550px' }}>
            <button className="modal-close" onClick={() => setIsOpen(false)}><X /></button>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
              {isEdit ? 'Edit Product Details' : 'Add Product to Shop'}
            </h2>

            {formError && <div className="alert alert-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>{formError}</div>}

            <form onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="prod-title">Product Title</label>
                <input
                  id="prod-title"
                  type="text"
                  className="form-control"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-cat">Category</label>
                  <select 
                    id="prod-cat"
                    className="form-control form-select" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Kitchen">Home & Kitchen</option>
                    <option value="Beauty & Grooming">Beauty & Grooming</option>
                    <option value="Books">Books</option>
                    <option value="Sports & Fitness">Sports & Fitness</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-price">Price (₹)</label>
                  <input
                    id="prod-price"
                    type="number"
                    step="0.01"
                    className="form-control"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prod-stock">Stock Quantity</label>
                  <input
                    id="prod-stock"
                    type="number"
                    className="form-control"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prod-img">Image URL</label>
                  <input
                    id="prod-img"
                    type="url"
                    className="form-control"
                    placeholder="https://images.unsplash.com/..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" htmlFor="prod-desc">Product Description</label>
                <textarea
                  id="prod-desc"
                  className="form-control"
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={formSubmitting}>
                  <Save size={16} /> {formSubmitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
