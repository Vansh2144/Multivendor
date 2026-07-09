import React, { useState, useEffect } from 'react';
import { ShoppingBag, ShoppingCart, Key, LogOut, Bell, Shield, Store, User, Compass, Layers } from 'lucide-react';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import VendorDashboard from './pages/VendorDashboard';
import VendorProducts from './pages/VendorProducts';
import AdminDashboard from './pages/AdminDashboard';
import Auth from './pages/Auth';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('multimart_token') || '');
  const [user, setUser] = useState(null);
  
  // Navigation Routing State
  const [activePage, setActivePage] = useState('home'); // home, product-detail, cart, checkout, my-orders, vendor-dashboard, vendor-products, admin-dashboard, auth
  const [selectedProductId, setSelectedProductId] = useState('');
  
  // Cart & Notification states
  const [cartCount, setCartCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  // Fetch current user details if token exists
  const fetchCurrentUser = async (authToken) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        // Direct vendor or admin to their dashboards upon login
        if (data.user.role === 'VENDOR') {
          setActivePage('vendor-dashboard');
        } else if (data.user.role === 'ADMIN') {
          setActivePage('admin-dashboard');
        } else {
          setActivePage('home');
        }
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error(err);
      handleLogout();
    }
  };

  const fetchCartCount = async () => {
    if (!token || (user && user.role !== 'CONSUMER')) {
      setCartCount(0);
      return;
    }
    try {
      const res = await fetch('/api/orders/cart', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setCartCount(data.reduce((acc, item) => acc + item.quantity, 0));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/orders/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setNotifications(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser(token);
    } else {
      setUser(null);
    }
  }, [token]);

  useEffect(() => {
    if (token && user) {
      fetchCartCount();
      fetchNotifications();
      // Poll notifications every 10 seconds in background
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [token, user]);

  const handleAuthSuccess = (newToken, authUser) => {
    localStorage.setItem('multimart_token', newToken);
    setToken(newToken);
    setUser(authUser);
    showAlert('success', 'Logged in successfully!');
  };

  const handleLogout = () => {
    localStorage.removeItem('multimart_token');
    setToken('');
    setUser(null);
    setActivePage('home');
    showAlert('info', 'Logged out of workspace.');
  };

  const showAlert = (type, text) => {
    setAlertMsg({ type, text });
    setTimeout(() => setAlertMsg({ type: '', text: '' }), 5000);
  };

  const handleAddToCart = async (productId, quantity = 1) => {
    if (!token) {
      setActivePage('auth');
      return;
    }
    try {
      const res = await fetch('/api/orders/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId, quantity })
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to add to cart');
      }

      showAlert('success', 'Product added to cart!');
      fetchCartCount();
    } catch (err) {
      showAlert('danger', err.message);
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await fetch('/api/orders/notifications/read', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  // Switch demo account shortcut helper
  const handleQuickLogin = async (email) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: 'password' })
      });
      const data = await response.json();
      if (response.ok) {
        handleAuthSuccess(data.token, data.user);
      } else {
        showAlert('danger', data.error);
      }
    } catch (err) {
      showAlert('danger', 'Demo connection error');
    }
  };

  // Navigations Handler
  const navigateToProduct = (id) => {
    setSelectedProductId(id);
    setActivePage('product-detail');
  };

  // Unread count
  const unreadNotifCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="app-container">
      
      {/* Demo shortcuts helper bar */}
      <div 
        style={{ 
          background: 'linear-gradient(90deg, #1E1B4B, #311042)', 
          borderBottom: '1px solid rgba(255,255,255,0.1)', 
          padding: '0.4rem 1.5rem', 
          fontSize: '0.8rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
          zIndex: 101
        }}
      >
        <span style={{ color: '#E0E7FF', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Layers size={14} /> DEMO WORKSPACE SHORTCUTS:
        </span>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)' }}>Quick login as:</span>
          <button className="btn btn-secondary" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px' }} onClick={() => handleQuickLogin('consumer@multimart.com')}>Consumer</button>
          <button className="btn btn-secondary" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px' }} onClick={() => handleQuickLogin('vendor1@multimart.com')}>Vendor 1 (Electr)</button>
          <button className="btn btn-secondary" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px' }} onClick={() => handleQuickLogin('vendor2@multimart.com')}>Vendor 2 (Fashion)</button>
          <button className="btn btn-secondary" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px' }} onClick={() => handleQuickLogin('vendor3@multimart.com')}>Vendor 3 (Pending)</button>
          <button className="btn btn-secondary" style={{ padding: '0.15rem 0.5rem', fontSize: '0.75rem', borderRadius: '4px' }} onClick={() => handleQuickLogin('admin@multimart.com')}>Admin</button>
        </div>
      </div>

      {/* Main navigation Header */}
      <header className="navbar">
        <div className="navbar-container">
          <a href="#" className="navbar-logo" onClick={(e) => { e.preventDefault(); setActivePage(user && user.role === 'VENDOR' ? 'vendor-dashboard' : user && user.role === 'ADMIN' ? 'admin-dashboard' : 'home'); }}>
            <ShoppingBag size={24} style={{ color: 'var(--primary)' }} /> MultiMart
          </a>

          {/* Navigation Links */}
          <nav className="navbar-links">
            {(!user || user.role === 'CONSUMER') && (
              <>
                <a href="#" className={`navbar-link ${activePage === 'home' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActivePage('home'); }}>
                  <Compass size={18} /> Browse Catalog
                </a>
                {user && (
                  <a href="#" className={`navbar-link ${activePage === 'my-orders' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActivePage('my-orders'); }}>
                    <ShoppingBag size={18} /> My Orders
                  </a>
                )}
                {user && (
                  <a href="#" className={`navbar-link ${activePage === 'cart' ? 'active' : ''}`} style={{ position: 'relative' }} onClick={(e) => { e.preventDefault(); setActivePage('cart'); }}>
                    <ShoppingCart size={18} /> Cart
                    {cartCount > 0 && (
                      <span style={{ position: 'absolute', top: '-8px', right: '-12px', background: 'var(--primary)', color: '#FFF', fontSize: '0.65rem', padding: '0.15rem 0.4rem', borderRadius: '50%', fontWeight: 'bold' }}>
                        {cartCount}
                      </span>
                    )}
                  </a>
                )}
              </>
            )}

            {user && user.role === 'VENDOR' && (
              <>
                <a href="#" className={`navbar-link ${activePage === 'vendor-dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActivePage('vendor-dashboard'); }}>
                  <Compass size={18} /> Shop Stats
                </a>
                <a href="#" className={`navbar-link ${activePage === 'vendor-products' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActivePage('vendor-products'); }}>
                  <Store size={18} /> Inventory CRUD
                </a>
              </>
            )}

            {user && user.role === 'ADMIN' && (
              <a href="#" className={`navbar-link ${activePage === 'admin-dashboard' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); setActivePage('admin-dashboard'); }}>
                <Shield size={18} /> Admin Dashboard
              </a>
            )}

            {/* Auth Session Button */}
            {!user ? (
              <a href="#" className={`btn btn-primary ${activePage === 'auth' ? 'active' : ''}`} style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={(e) => { e.preventDefault(); setActivePage('auth'); }}>
                <Key size={14} /> Sign In
              </a>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                {/* Notifications dropdown bell */}
                <div style={{ position: 'relative' }}>
                  <button 
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    onClick={() => { setShowNotifDropdown(!showNotifDropdown); handleMarkNotificationsRead(); }}
                  >
                    <Bell size={18} className={unreadNotifCount > 0 ? 'pulse-indicator' : ''} />
                    {unreadNotifCount > 0 && (
                      <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--danger)', width: '6px', height: '6px', borderRadius: '50%' }}></span>
                    )}
                  </button>
                  {showNotifDropdown && (
                    <div 
                      className="glass-panel" 
                      style={{ 
                        position: 'absolute', 
                        right: 0, 
                        top: '30px', 
                        width: '280px', 
                        maxHeight: '300px', 
                        overflowY: 'auto', 
                        padding: '1rem', 
                        zIndex: 200,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.75rem',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                      }}
                    >
                      <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.4rem' }}>Inbox Notifications</h4>
                      {notifications.length === 0 ? (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No notifications</p>
                      ) : (
                        notifications.slice(0, 5).map((notif, idx) => (
                          <div key={idx} style={{ fontSize: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.4rem' }}>
                            <p style={{ color: notif.isRead ? 'var(--text-muted)' : '#FFFFFF' }}>{notif.message}</p>
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Profile Widget */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    Welcome, <strong style={{ color: '#FFF' }}>{user.name}</strong> ({user.role})
                  </span>
                  <button className="btn btn-secondary btn-icon" style={{ width: '32px', height: '32px' }} onClick={handleLogout} title="Sign Out">
                    <LogOut size={14} />
                  </button>
                </div>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Floating Status Notification Toast */}
      {alertMsg.text && (
        <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000, minWidth: '280px', maxWidth: '400px', animation: 'slideIn 0.3s ease-out' }}>
          <div className={`alert alert-${alertMsg.type === 'danger' ? 'danger' : 'success'}`} style={{ margin: 0, boxShadow: 'var(--shadow-glass)' }}>
            {alertMsg.text}
          </div>
        </div>
      )}

      {/* View router switcher */}
      <main className="main-content">
        {activePage === 'home' && (
          <Home 
            onSelectProduct={navigateToProduct} 
            onAddToCart={handleAddToCart}
            token={token}
            userRole={user ? user.role : 'CONSUMER'}
          />
        )}
        
        {activePage === 'product-detail' && (
          <ProductDetail 
            productId={selectedProductId}
            onBack={() => setActivePage('home')}
            onAddToCart={handleAddToCart}
            token={token}
            userRole={user ? user.role : 'CONSUMER'}
          />
        )}

        {activePage === 'cart' && (
          <Cart 
            token={token} 
            onCheckout={() => setActivePage('checkout')}
            onBrowse={() => setActivePage('home')}
          />
        )}

        {activePage === 'checkout' && (
          <Checkout 
            token={token}
            onOrderSuccess={() => {
              showAlert('success', 'Order placed successfully!');
              setActivePage('my-orders');
              fetchCartCount();
            }}
            onBackToCart={() => setActivePage('cart')}
          />
        )}

        {activePage === 'my-orders' && (
          <Orders token={token} />
        )}

        {activePage === 'vendor-dashboard' && (
          <VendorDashboard token={token} />
        )}

        {activePage === 'vendor-products' && (
          <VendorProducts 
            token={token} 
            onPreviewProduct={navigateToProduct}
          />
        )}

        {activePage === 'admin-dashboard' && (
          <AdminDashboard token={token} />
        )}

        {activePage === 'auth' && (
          <Auth onAuthSuccess={handleAuthSuccess} />
        )}
      </main>

      <footer className="footer">
        <div className="footer-logo">🛒 MultiMart Marketplace</div>
        <p>© 2026 MultiMart Inc. All rights reserved. Empowering independent stores globally.</p>
      </footer>
    </div>
  );
}
