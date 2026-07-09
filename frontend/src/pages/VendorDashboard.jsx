import React, { useState, useEffect } from 'react';
import { DollarSign, BarChart3, Package, Package2, AlertTriangle, Truck, UserCheck, ShieldAlert } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function VendorDashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [vendorOrders, setVendorOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboardStats = async () => {
    try {
      const res = await fetch('/api/vendors/dashboard/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch vendor statistics');
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendorOrders = async () => {
    try {
      const res = await fetch('/api/orders/vendor-orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setVendorOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/status/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update order status');
      
      // Refresh statistics and order list
      fetchDashboardStats();
      fetchVendorOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboardStats();
      fetchVendorOrders();
    }
  }, [token]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Vendor Portal</h1>
        <div className="skeleton" style={{ height: '150px', borderRadius: 'var(--radius-lg)' }}></div>
        <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShieldAlert /> {error}</div>;
  }

  const { metrics, lowStockProducts, chartData } = stats;

  return (
    <div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2.5rem', fontFamily: 'var(--font-heading)' }}>
        🏪 Vendor Dashboard
      </h1>

      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Metric 1 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>Net Earnings</span>
            <strong style={{ fontSize: '1.5rem', color: '#FFFFFF' }}>₹{metrics.netRevenue.toLocaleString()}</strong>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.1rem' }}>
              Commission rate: {stats.metrics ? stats.commissionRate : 10}%
            </span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(236, 72, 153, 0.1)', color: 'var(--accent)' }}>
            <BarChart3 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>Gross Revenue</span>
            <strong style={{ fontSize: '1.5rem', color: '#FFFFFF' }}>₹{metrics.rawRevenue.toLocaleString()}</strong>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <Package size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>Items Sold</span>
            <strong style={{ fontSize: '1.5rem', color: '#FFFFFF' }}>{metrics.totalSalesQuantity}</strong>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--info)' }}>
            <Package2 size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>Total Products</span>
            <strong style={{ fontSize: '1.5rem', color: '#FFFFFF' }}>{metrics.totalProducts}</strong>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2.5rem', marginBottom: '3rem', alignItems: 'start' }}>
        
        {/* Sales Chart */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Revenue Growth Overview</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-glass)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="earnings" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" name="My Earnings (₹)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock alert list */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FFFFFF' }}>
            <AlertTriangle size={18} style={{ color: 'var(--warning)' }} /> Low Stock Warnings
          </h3>

          {lowStockProducts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>✓ All inventory levels are healthy.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {lowStockProducts.map(prod => (
                <div key={prod.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.5rem' }}>
                  <div>
                    <span style={{ fontWeight: 500, fontSize: '0.9rem', color: '#FFFFFF', display: 'block' }}>{prod.title}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Category: {prod.category}</span>
                  </div>
                  <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Stock: {prod.stock}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Orders Manager List */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontFamily: 'var(--font-heading)' }}>
          <Truck size={20} style={{ color: 'var(--primary)' }} /> Incoming Customer Orders
        </h3>

        {ordersLoading ? (
          <div className="skeleton" style={{ height: '150px', borderRadius: 'var(--radius-md)' }}></div>
        ) : vendorOrders.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', padding: '2rem 0', textAlign: 'center' }}>No orders have been received for your products yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Order details</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Product Info</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Customer</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Value</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Delivery Status</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendorOrders.map((item, idx) => {
                  const parentOrder = item.order;
                  const customer = parentOrder.consumer;
                  const payment = parentOrder.payments && parentOrder.payments.length > 0 ? parentOrder.payments[0] : null;

                  return (
                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '0.925rem' }}>
                      {/* Order info */}
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{ fontWeight: 600, color: '#FFFFFF', display: 'block' }}>#{parentOrder.id.substring(0, 8).toUpperCase()}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </td>

                      {/* Product */}
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{ color: '#FFFFFF', display: 'block', fontWeight: 500 }}>{item.product.title}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Qty: {item.quantity} x ₹{item.price}</span>
                      </td>

                      {/* Customer */}
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span style={{ display: 'block' }}>{customer.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{customer.email}</span>
                      </td>

                      {/* Value */}
                      <td style={{ padding: '1rem 0.5rem', fontWeight: 600, color: 'var(--primary)' }}>
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '1rem 0.5rem' }}>
                        <span className={`badge ${
                          parentOrder.status === 'DELIVERED' ? 'badge-success' : 
                          parentOrder.status === 'DISPATCHED' ? 'badge-warning' : 
                          parentOrder.status === 'CANCELLED' ? 'badge-danger' : 'badge-info'
                        }`}>
                          {parentOrder.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                        {parentOrder.status === 'PLACED' && (
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(parentOrder.id, 'CONFIRMED')}
                          >
                            Accept Order
                          </button>
                        )}
                        {parentOrder.status === 'CONFIRMED' && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(parentOrder.id, 'DISPATCHED')}
                          >
                            Mark Dispatched
                          </button>
                        )}
                        {parentOrder.status === 'DISPATCHED' && (
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', background: 'var(--success)' }}
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(parentOrder.id, 'DELIVERED')}
                          >
                            Mark Delivered
                          </button>
                        )}
                        {['DELIVERED', 'CANCELLED'].includes(parentOrder.status) && (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Completed</span>
                        )}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
