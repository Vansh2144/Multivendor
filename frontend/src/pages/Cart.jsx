import React, { useState, useEffect } from 'react';
import { ShoppingCart as CartIcon, Trash2, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Cart({ token, onCheckout, onBrowse }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCartItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch cart');
      setCartItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQty = async (itemId, currentQty, stock, change) => {
    const newQty = currentQty + change;
    if (newQty <= 0) return;
    if (newQty > stock) return;

    try {
      const res = await fetch(`/api/orders/cart/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quantity: newQty })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update quantity');
      fetchCartItems();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const res = await fetch(`/api/orders/cart/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to remove item');
      fetchCartItems();
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    if (token) fetchCartItems();
  }, [token]);

  const totalCost = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Shopping Cart</h1>
        <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <CartIcon size={32} style={{ color: 'var(--primary)' }} /> Your Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <CartIcon size={56} style={{ marginBottom: '1.5rem', color: 'var(--primary)', opacity: 0.8 }} />
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#FFFFFF' }}>Your cart is empty</h2>
          <p style={{ marginBottom: '2rem' }}>Add some products from the catalog to get started.</p>
          <button className="btn btn-primary" onClick={onBrowse}>
            <ArrowLeft size={16} /> Start Browsing
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2.5rem', alignItems: 'start' }}>
          
          {/* Cart items list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {cartItems.map(item => {
              const product = item.product;
              const img = product.images && product.images.length > 0 
                ? product.images[0].imageUrl 
                : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
              
              return (
                <div key={item.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Thumbnail */}
                  <div style={{ width: '80px', height: '80px', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-glass)', flexShrink: 0 }}>
                    <img src={img} alt={product.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>

                  {/* Title & Vendor */}
                  <div style={{ flexGrow: 1, minWidth: '200px' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{product.title}</h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 600 }}>
                      Shop: {product.vendor ? product.vendor.shopName : 'Direct Seller'}
                    </span>
                  </div>

                  {/* Quantity adjustment */}
                  <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.03)' }}>
                    <button 
                      className="btn" 
                      style={{ padding: '0.4rem 0.8rem', background: 'transparent' }}
                      onClick={() => handleUpdateQty(item.id, item.quantity, product.stock, -1)}
                    >
                      -
                    </button>
                    <span style={{ width: '30px', textAlign: 'center', fontWeight: 600 }}>{item.quantity}</span>
                    <button 
                      className="btn" 
                      style={{ padding: '0.4rem 0.8rem', background: 'transparent' }}
                      onClick={() => handleUpdateQty(item.id, item.quantity, product.stock, 1)}
                    >
                      +
                    </button>
                  </div>

                  {/* Pricing */}
                  <div style={{ minWidth: '100px', textAlign: 'right' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Unit Price</span>
                    <span style={{ fontWeight: 600 }}>₹{product.price.toLocaleString()}</span>
                  </div>

                  <div style={{ minWidth: '120px', textAlign: 'right' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Total</span>
                    <span style={{ fontWeight: 700, color: '#FFFFFF', fontSize: '1.1rem' }}>
                      ₹{(product.price * item.quantity).toLocaleString()}
                    </span>
                  </div>

                  {/* Remove Button */}
                  <button 
                    className="btn btn-danger btn-icon" 
                    style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                    onClick={() => handleRemoveItem(item.id)}
                    title="Remove from Cart"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Cart Summary Panel */}
          <div className="glass-panel" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-glass)' }}>
              Cart Summary
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Items count:</span>
              <span style={{ fontWeight: 600 }}>{cartItems.reduce((acc, item) => acc + item.quantity, 0)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', fontSize: '1.25rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem' }}>
              <span>Total Price:</span>
              <span style={{ fontWeight: 800, color: 'var(--primary)' }}>₹{totalCost.toLocaleString()}</span>
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', padding: '0.85rem' }}
              onClick={onCheckout}
            >
              Checkout <ArrowRight size={16} />
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
