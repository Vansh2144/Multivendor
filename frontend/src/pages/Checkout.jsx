import React, { useState, useEffect } from 'react';
import { CreditCard, Truck, ClipboardList, CheckCircle, ArrowLeft } from 'lucide-react';

export default function Checkout({ token, onOrderSuccess, onBackToCart }) {
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CARD'); // CARD, UPI, COD
  
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(true);
  const [error, setError] = useState('');
  
  const fetchCartItems = async () => {
    try {
      const res = await fetch('/api/orders/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setCartItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    fetchCartItems();
    // Default mock address
    setStreet('123 Main Street, Sector 4');
    setCity('New Delhi');
    setState('Delhi');
    setPincode('110001');
  }, []);

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ street, city, state, pincode, paymentMethod })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Checkout failed');
      }

      onOrderSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const totalCost = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  if (cartLoading) {
    return (
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    );
  }

  return (
    <div>
      <button className="btn btn-secondary" onClick={onBackToCart} style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Edit Cart
      </button>

      <h1 style={{ fontSize: '2.5rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <ClipboardList size={32} style={{ color: 'var(--primary)' }} /> Order Checkout
      </h1>

      {error && <div className="alert alert-danger">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '2.5rem', alignItems: 'start' }}>
        
        {/* Checkout Forms */}
        <form onSubmit={handleCheckoutSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Shipping address form */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Truck size={18} style={{ color: 'var(--primary)' }} /> Delivery Address
            </h3>
            
            <div className="form-group">
              <label className="form-label" htmlFor="chk-street">Street Address</label>
              <input
                id="chk-street"
                type="text"
                className="form-control"
                placeholder="Flat / House No / Area"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-city">City</label>
                <input
                  id="chk-city"
                  type="text"
                  className="form-control"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-state">State</label>
                <input
                  id="chk-state"
                  type="text"
                  className="form-control"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="chk-pincode">Pincode</label>
                <input
                  id="chk-pincode"
                  type="text"
                  className="form-control"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Payment method selector */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={18} style={{ color: 'var(--primary)' }} /> Select Payment Method
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <label 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  padding: '1rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: `1px solid ${paymentMethod === 'CARD' ? 'var(--primary)' : 'var(--border-glass)'}`, 
                  background: paymentMethod === 'CARD' ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'CARD'}
                  onChange={() => setPaymentMethod('CARD')}
                />
                <div>
                  <strong style={{ display: 'block' }}>Credit / Debit Card</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Secure payment via Stripe</span>
                </div>
              </label>

              <label 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  padding: '1rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: `1px solid ${paymentMethod === 'UPI' ? 'var(--primary)' : 'var(--border-glass)'}`, 
                  background: paymentMethod === 'UPI' ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'UPI'}
                  onChange={() => setPaymentMethod('UPI')}
                />
                <div>
                  <strong style={{ display: 'block' }}>UPI Integration</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pay instantly via QR or UPI ID</span>
                </div>
              </label>

              <label 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  padding: '1rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: `1px solid ${paymentMethod === 'COD' ? 'var(--primary)' : 'var(--border-glass)'}`, 
                  background: paymentMethod === 'COD' ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                />
                <div>
                  <strong style={{ display: 'block' }}>Cash on Delivery (COD)</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Pay cash when shipment is delivered</span>
                </div>
              </label>
            </div>
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ padding: '1rem', fontSize: '1.1rem', fontWeight: 'bold' }}
            disabled={loading || cartItems.length === 0}
          >
            {loading ? 'Processing Order...' : `Pay & Place Order (₹${totalCost.toLocaleString()})`}
          </button>
        </form>

        {/* Order details panel */}
        <div className="glass-panel" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-glass)' }}>
            Confirm Items
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', maxHeight: '300px', overflowY: 'auto' }}>
            {cartItems.map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600 }}>
                  {item.quantity}x
                </span>
                <span style={{ flexGrow: 1, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: '0.9rem' }}>
                  {item.product.title}
                </span>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  ₹{(item.product.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <span>Subtotal:</span>
            <span>₹{totalCost.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <span>Delivery:</span>
            <span style={{ color: 'var(--success)' }}>FREE</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', fontWeight: 'bold' }}>
            <span>Final Amount:</span>
            <span style={{ color: 'var(--primary)' }}>₹{totalCost.toLocaleString()}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
