import React, { useState, useEffect } from 'react';
import { ShieldCheck, Users, Store, Package, ShoppingBag, ShieldAlert, Award, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard({ token }) {
  const [stats, setStats] = useState(null);
  const [vendorsList, setVendorsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vendorsLoading, setVendorsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pending actions states
  const [actionLoading, setActionLoading] = useState(false);
  const [editingCommId, setEditingCommId] = useState('');
  const [tempComm, setTempComm] = useState('');

  const fetchAdminStats = async () => {
    try {
      const res = await fetch('/api/vendors/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch admin stats');
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchVendors = async () => {
    try {
      const res = await fetch('/api/vendors/admin/vendors', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setVendorsList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setVendorsLoading(false);
    }
  };

  const handleUpdateStatus = async (vendorId, status) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/vendors/admin/vendors/${vendorId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');

      fetchAdminStats();
      fetchVendors();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveCommission = async (vendorId) => {
    try {
      const res = await fetch(`/api/vendors/admin/vendors/${vendorId}/commission`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ commissionRate: parseFloat(tempComm) })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to set commission');
      
      setEditingCommId('');
      fetchAdminStats();
      fetchVendors();
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAdminStats();
      fetchVendors();
    }
  }, [token]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Admin Control Center</h1>
        <div className="skeleton" style={{ height: '150px', borderRadius: 'var(--radius-lg)' }}></div>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShieldAlert /> {error}</div>;
  }

  const { metrics, pendingVendors, chartData } = stats;

  return (
    <div>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '2.5rem', fontFamily: 'var(--font-heading)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <ShieldCheck size={36} style={{ color: 'var(--accent)' }} /> Admin Control Panel
      </h1>

      {/* Analytics Widgets */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Metric 1 */}
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)' }}>
            <Award size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Platform Commission Earning</span>
            <strong style={{ fontSize: '1.4rem', color: '#FFFFFF' }}>₹{metrics.platformEarnings.toLocaleString()}</strong>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(236,72,153,0.1)', color: 'var(--accent)' }}>
            <TrendingUp size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Gross Platform Sales (GMV)</span>
            <strong style={{ fontSize: '1.4rem', color: '#FFFFFF' }}>₹{metrics.gmv.toLocaleString()}</strong>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(16,185,129,0.1)', color: 'var(--success)' }}>
            <Users size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Total Customers</span>
            <strong style={{ fontSize: '1.4rem', color: '#FFFFFF' }}>{metrics.totalUsers}</strong>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(59,130,246,0.1)', color: 'var(--info)' }}>
            <Store size={22} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Registered Shops</span>
            <strong style={{ fontSize: '1.4rem', color: '#FFFFFF' }}>{metrics.totalVendors}</strong>
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1.2fr', gap: '2.5rem', marginBottom: '3rem', alignItems: 'start' }}>
        
        {/* Global Sales Chart */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Global Sales Trend</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorGmv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent)" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-glass)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="gmv" stroke="var(--accent)" strokeWidth={2} fillOpacity={1} fill="url(#colorGmv)" name="Platform GMV (₹)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vendor Approval Queue */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FFFFFF' }}>
             Shop Request approvals
          </h3>

          {pendingVendors.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>✓ No pending vendor registrations.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {pendingVendors.map(vendor => (
                <div key={vendor.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '1rem', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.01)' }}>
                  <div>
                    <strong style={{ fontSize: '1rem', color: '#FFFFFF', display: 'block' }}>{vendor.shopName}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered by: {vendor.user.name} ({vendor.user.email})</span>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{vendor.description || 'No description provided'}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', background: 'var(--success)' }}
                      disabled={actionLoading}
                      onClick={() => handleUpdateStatus(vendor.id, 'APPROVED')}
                    >
                      Approve Shop
                    </button>
                    <button 
                      className="btn btn-danger" 
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                      disabled={actionLoading}
                      onClick={() => handleUpdateStatus(vendor.id, 'SUSPENDED')}
                    >
                      Deny
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Vendors List Management */}
      <div className="glass-panel" style={{ padding: '2rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Verify & Manage Registered Vendors</h3>

        {vendorsLoading ? (
          <div className="skeleton" style={{ height: '150px', borderRadius: 'var(--radius-md)' }}></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>Shop Info</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Owner</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Status</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Products Listed</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Commission Rate</th>
                  <th style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendorsList.map(vendor => (
                  <tr key={vendor.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '0.925rem' }}>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 600, color: '#FFFFFF' }}>{vendor.shopName}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span style={{ display: 'block' }}>{vendor.user.name}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{vendor.user.email}</span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span className={`badge ${
                        vendor.status === 'APPROVED' ? 'badge-success' : 
                        vendor.status === 'PENDING' ? 'badge-warning' : 'badge-danger'
                      }`}>
                        {vendor.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: 500 }}>{vendor._count.products} products</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      {editingCommId === vendor.id ? (
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <input 
                            type="number" 
                            className="form-control" 
                            style={{ width: '70px', padding: '0.25rem 0.5rem', fontSize: '0.85rem' }} 
                            value={tempComm}
                            onChange={(e) => setTempComm(e.target.value)}
                          /> %
                        </div>
                      ) : (
                        <span>{vendor.commissionRate} %</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      {editingCommId === vendor.id ? (
                        <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'flex-end' }}>
                          <button className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => handleSaveCommission(vendor.id)}>Save</button>
                          <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }} onClick={() => setEditingCommId('')}>Cancel</button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button 
                            className="btn btn-secondary" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} 
                            onClick={() => {
                              setEditingCommId(vendor.id);
                              setTempComm(vendor.commissionRate.toString());
                            }}
                          >
                            Set Commission
                          </button>
                          {vendor.status === 'APPROVED' ? (
                            <button 
                              className="btn btn-danger" 
                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)' }}
                              disabled={actionLoading}
                              onClick={() => handleUpdateStatus(vendor.id, 'SUSPENDED')}
                            >
                              Suspend Shop
                            </button>
                          ) : (
                            vendor.status === 'SUSPENDED' && (
                              <button 
                                className="btn btn-primary" 
                                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', background: 'var(--success)' }}
                                disabled={actionLoading}
                                onClick={() => handleUpdateStatus(vendor.id, 'APPROVED')}
                              >
                                Reactivate
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
