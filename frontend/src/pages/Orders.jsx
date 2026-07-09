import React, { useState, useEffect } from 'react';
import { Package, Clock, ShieldCheck, MapPin, Truck, HelpCircle } from 'lucide-react';

export default function Orders({ token }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders/my-orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch orders');
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchOrders();
  }, [token]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Order History</h1>
        <div className="skeleton" style={{ height: '200px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Package size={32} style={{ color: 'var(--primary)' }} /> Your Order History
      </h1>

      {orders.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Clock size={48} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
          <h2 style={{ fontSize: '1.5rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>No orders placed yet</h2>
          <p>Orders you purchase will show up here along with live shipping tracking details.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {orders.map(order => {
            const payment = order.payments && order.payments.length > 0 ? order.payments[0] : null;
            const shipment = order.shipments && order.shipments.length > 0 ? order.shipments[0] : null;
            
            // Map status code to human status classes
            let statusBadgeClass = 'badge-info';
            if (order.status === 'DELIVERED') statusBadgeClass = 'badge-success';
            if (order.status === 'CANCELLED') statusBadgeClass = 'badge-danger';
            if (order.status === 'DISPATCHED') statusBadgeClass = 'badge-warning';

            return (
              <div key={order.id} className="glass-panel" style={{ padding: '2rem' }}>
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', paddingBottom: '1.25rem', borderBottom: '1px solid var(--border-glass)', marginBottom: '1.5rem', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Order ID</span>
                    <strong style={{ display: 'block', fontSize: '1.05rem', color: '#FFFFFF' }}>#{order.id.substring(0, 13).toUpperCase()}...</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Placed On</span>
                    <span style={{ display: 'block', fontWeight: 500 }}>{new Date(order.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Amount</span>
                    <strong style={{ display: 'block', color: 'var(--primary)', fontSize: '1.15rem' }}>₹{order.totalAmount.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>Status</span>
                    <span className={`badge ${statusBadgeClass}`}>{order.status}</span>
                  </div>
                </div>

                {/* Tracking / Timeline View */}
                {shipment && order.status !== 'CANCELLED' && (
                  <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Truck size={16} style={{ color: 'var(--primary)' }} /> Live Tracking Details
                      </span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Carrier: <strong>{shipment.carrier}</strong> | Tracking ID: <strong>{shipment.trackingId}</strong>
                      </span>
                    </div>

                    {/* Timeline stepper */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', marginTop: '1.5rem' }}>
                      
                      {/* Connector Line */}
                      <div style={{ position: 'absolute', top: '10px', left: '20px', right: '20px', height: '3px', background: 'rgba(255,255,255,0.08)', zIndex: 0 }}></div>
                      
                      {/* Step: Placed */}
                      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--success)', border: '4px solid var(--bg-surface)' }}></div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>Placed</span>
                      </div>

                      {/* Step: Confirmed */}
                      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div style={{ 
                          width: '22px', height: '22px', borderRadius: '50%', 
                          background: ['CONFIRMED', 'DISPATCHED', 'DELIVERED'].includes(order.status) ? 'var(--success)' : 'rgba(255,255,255,0.1)', 
                          border: '4px solid var(--bg-surface)' 
                        }}></div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>Confirmed</span>
                      </div>

                      {/* Step: Dispatched */}
                      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div style={{ 
                          width: '22px', height: '22px', borderRadius: '50%', 
                          background: ['DISPATCHED', 'DELIVERED'].includes(order.status) ? 'var(--success)' : 'rgba(255,255,255,0.1)', 
                          border: '4px solid var(--bg-surface)' 
                        }}></div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>Dispatched</span>
                      </div>

                      {/* Step: Delivered */}
                      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div style={{ 
                          width: '22px', height: '22px', borderRadius: '50%', 
                          background: order.status === 'DELIVERED' ? 'var(--success)' : 'rgba(255,255,255,0.1)', 
                          border: '4px solid var(--bg-surface)' 
                        }}></div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>Delivered</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Items Purchased List */}
                <h4 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#FFFFFF' }}>Items Ordered</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  {order.items.map((item, idx) => {
                    const prod = item.product;
                    const img = prod.images && prod.images.length > 0 ? prod.images[0].imageUrl : '';
                    return (
                      <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                        {img && (
                          <div style={{ width: '45px', height: '45px', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                            <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        )}
                        <div style={{ flexGrow: 1 }}>
                          <span style={{ fontSize: '0.925rem', fontWeight: 500, color: '#FFFFFF', display: 'block' }}>{prod.title}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Shop: {item.vendor ? item.vendor.shopName : 'Direct Vendor'}</span>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>{item.quantity} x ₹{item.price}</span>
                          <span style={{ fontWeight: 600 }}>₹{(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Payment records */}
                {payment && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', fontSize: '0.85rem', color: 'var(--text-muted)', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                    <span>Payment Method: <strong style={{ color: '#FFFFFF' }}>{payment.method}</strong></span>
                    <span>Status: <strong style={{ color: payment.status === 'COMPLETED' ? 'var(--success)' : 'var(--warning)' }}>{payment.status}</strong></span>
                    {payment.transactionId && <span>Transaction ID: <code style={{ color: 'var(--accent)' }}>{payment.transactionId}</code></span>}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
