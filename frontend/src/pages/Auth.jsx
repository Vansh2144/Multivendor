import React, { useState } from 'react';
import { LogIn, UserPlus, Shield, User, Store } from 'lucide-react';

export default function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('CONSUMER'); // CONSUMER or VENDOR
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [description, setDescription] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    const url = isLogin ? '/api/auth/login' : '/api/auth/register';
    const payload = isLogin 
      ? { email, password }
      : { name, email, password, role, shopName, description };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (isLogin) {
        onAuthSuccess(data.token, data.user);
      } else {
        setSuccessMsg(role === 'VENDOR' 
          ? 'Registration successful! Your shop is created and is PENDING admin approval.' 
          : 'Registration successful! Please login.');
        setIsLogin(true);
        // Clear fields
        setName('');
        setShopName('');
        setDescription('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '4rem auto', padding: '2.5rem' }} className="glass-panel">
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #FFF, #818CF8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          {isLogin ? 'Access your MultiMart workspace' : 'Register to start buying or selling'}
        </p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <div className="form-group">
              <label className="form-label">Select Account Type</label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className={`btn ${role === 'CONSUMER' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1, padding: '0.6rem' }}
                  onClick={() => setRole('CONSUMER')}
                >
                  <User size={16} /> Consumer
                </button>
                <button
                  type="button"
                  className={`btn ${role === 'VENDOR' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1, padding: '0.6rem' }}
                  onClick={() => setRole('VENDOR')}
                >
                  <Store size={16} /> Vendor
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                type="text"
                className="form-control"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {role === 'VENDOR' && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-shop">Shop Name</label>
                  <input
                    id="reg-shop"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Gadget Store"
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="reg-desc">Shop Description</label>
                  <textarea
                    id="reg-desc"
                    className="form-control"
                    placeholder="Describe your shop..."
                    rows="3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </>
            )}
          </>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="auth-email">Email Address</label>
          <input
            id="auth-email"
            type="email"
            className="form-control"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            className="form-control"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary" 
          style={{ width: '100%', marginTop: '1rem', padding: '0.8rem' }}
          disabled={loading}
        >
          {loading ? 'Processing...' : isLogin ? (
            <>
              <LogIn size={18} /> Sign In
            </>
          ) : (
            <>
              <UserPlus size={18} /> Register Shop
            </>
          )}
        </button>
      </form>

      <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
        <span style={{ color: 'var(--text-muted)' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
        </span>
        <button
          type="button"
          style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600 }}
          onClick={() => {
            setIsLogin(!isLogin);
            setError('');
          }}
        >
          {isLogin ? 'Sign Up' : 'Log In'}
        </button>
      </div>

      <div style={{ borderTop: '1px solid var(--border-glass)', marginTop: '2rem', paddingTop: '1rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <p>💡 Demo Accounts for fast testing (password: <code>password</code>):</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
          <div>👤 Consumer:<br/><code>consumer@multimart.com</code></div>
          <div>🛠️ Admin:<br/><code>admin@multimart.com</code></div>
          <div>🏪 Vendor (Electr):<br/><code>vendor1@multimart.com</code></div>
          <div>👗 Vendor (Fashion):<br/><code>vendor2@multimart.com</code></div>
        </div>
      </div>
    </div>
  );
}
