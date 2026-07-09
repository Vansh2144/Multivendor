import React, { useState, useEffect } from 'react';
import { Search, ShoppingCart, SlidersHorizontal, Tag, Sparkles } from 'lucide-react';

export default function Home({ onSelectProduct, onAddToCart, token, userRole }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Filters
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let queryParams = [];
      if (search) queryParams.push(`search=${encodeURIComponent(search)}`);
      if (category) queryParams.push(`category=${encodeURIComponent(category)}`);
      if (sort) queryParams.push(`sort=${sort}`);

      const res = await fetch(`/api/products?${queryParams.join('&')}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load products');
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/products/categories');
      const data = await res.json();
      if (res.ok) setCategories(data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, category, sort]);

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div>
      {/* Hero Banner Section */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '3rem 2rem', 
          borderRadius: 'var(--radius-lg)', 
          marginBottom: '2.5rem',
          background: 'linear-gradient(135deg, rgba(21, 28, 44, 0.75), rgba(99, 102, 241, 0.12), rgba(217, 70, 239, 0.08))',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <span 
            className="badge badge-info" 
            style={{ marginBottom: '1rem', textTransform: 'none', background: 'rgba(99, 102, 241, 0.2)', color: '#A5B4FC' }}
          >
            <Sparkles size={12} style={{ marginRight: '4px' }} /> Discover MultiMart Marketplace
          </span>
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>
            Elevate Your Shopping Experience
          </h1>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1.5rem auto', fontSize: '1.05rem' }}>
            Browse and order high-quality products from top verified independent vendors with unified checkout & express delivery.
          </p>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '1.25rem', 
          display: 'flex', 
          flexWrap: 'wrap', 
          gap: '1rem', 
          alignItems: 'center', 
          marginBottom: '2rem' 
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flexGrow: 1, minWidth: '240px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="form-control"
            style={{ paddingLeft: '2.75rem' }}
            placeholder="Search items, keywords, categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '180px' }}>
          <Tag size={16} style={{ color: 'var(--text-muted)' }} />
          <select 
            className="form-control form-select" 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat, i) => (
              <option key={i} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Sort selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '180px' }}>
          <SlidersHorizontal size={16} style={{ color: 'var(--text-muted)' }} />
          <select 
            className="form-control form-select" 
            value={sort} 
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <div className="product-grid">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="glass-panel-card" style={{ height: '380px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="skeleton" style={{ flexGrow: 1, borderRadius: 'var(--radius-md)' }}></div>
              <div className="skeleton" style={{ height: '24px', width: '70%', borderRadius: '4px' }}></div>
              <div className="skeleton" style={{ height: '16px', width: '40%', borderRadius: '4px' }}></div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : products.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <ShoppingCart size={48} style={{ marginBottom: '1rem', color: 'var(--primary)' }} />
          <p style={{ fontSize: '1.1rem' }}>No products found matching your filter criteria.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map(product => {
            const mainImg = product.images && product.images.length > 0 
              ? product.images[0].imageUrl 
              : 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80';
            
            return (
              <div key={product.id} className="glass-panel-card" style={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }} onClick={() => onSelectProduct(product.id)}>
                {/* Product Image */}
                <div style={{ width: '100%', height: '200px', borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: '1.25rem', position: 'relative' }}>
                  <img 
                    src={mainImg} 
                    alt={product.title} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'var(--transition)' }}
                    className="rotate-on-hover"
                  />
                  {product.stock <= 5 && product.stock > 0 && (
                    <span 
                      className="badge badge-warning" 
                      style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', fontSize: '0.65rem' }}
                    >
                      Only {product.stock} left
                    </span>
                  )}
                  {product.stock === 0 && (
                    <span 
                      className="badge badge-danger" 
                      style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', fontSize: '0.65rem' }}
                    >
                      Out of stock
                    </span>
                  )}
                </div>

                {/* Vendor Shop Tag */}
                <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>
                  {product.vendor ? product.vendor.shopName : 'Direct Seller'}
                </span>

                {/* Title */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {product.title}
                </h3>

                {/* Rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ display: 'flex', color: '#F59E0B' }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <span key={star} style={{ fontSize: '0.9rem' }}>
                        {star <= Math.round(product.avgRating) ? '★' : '☆'}
                      </span>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    ({product.reviewCount || 0})
                  </span>
                </div>

                {/* Footer block (Price & Cart button) */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Price</span>
                    <span style={{ fontSize: '1.3rem', fontWeight: 700, color: '#FFFFFF' }}>₹{product.price.toLocaleString()}</span>
                  </div>
                  
                  {token && userRole === 'CONSUMER' && (
                    <button
                      className="btn btn-primary btn-icon hover-glow"
                      disabled={product.stock === 0}
                      onClick={(e) => {
                        e.stopPropagation(); // Avoid navigating to product detail
                        onAddToCart(product.id);
                      }}
                      title="Add to Cart"
                    >
                      <ShoppingCart size={16} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
