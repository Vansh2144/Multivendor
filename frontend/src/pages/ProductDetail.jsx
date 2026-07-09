import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, MessageSquare, Star, User, AlertCircle, ShoppingBag } from 'lucide-react';

export default function ProductDetail({ productId, onBack, onAddToCart, token, userRole }) {
  const [product, setProduct] = useState(null);
  const [activeImg, setActiveImg] = useState('');
  const [qty, setQty] = useState(1);
  
  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const fetchProductDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${productId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load product detail');
      setProduct(data);
      if (data.images && data.images.length > 0) {
        setActiveImg(data.images[0].imageUrl);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [productId]);

  const handleAddReview = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');
    setReviewSubmitting(true);

    try {
      const res = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review');
      }

      setReviewSuccess('Review posted successfully!');
      setComment('');
      // Reload details to get new review
      fetchProductDetails();
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <button className="btn btn-secondary btn-icon" onClick={onBack}><ArrowLeft size={18} /></button>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
          <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-lg)' }}></div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="skeleton" style={{ height: '36px', width: '80%', borderRadius: '4px' }}></div>
            <div className="skeleton" style={{ height: '20px', width: '30%', borderRadius: '4px' }}></div>
            <div className="skeleton" style={{ height: '100px', width: '100%', borderRadius: '4px' }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '1rem' }}><ArrowLeft size={16} /> Back</button>
        <div className="alert alert-danger">{error || 'Product not found'}</div>
      </div>
    );
  }

  return (
    <div>
      {/* Back button */}
      <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Catalog
      </button>

      {/* Main product card */}
      <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: 'var(--radius-lg)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem', marginBottom: '3rem' }}>
        
        {/* Images Column */}
        <div>
          <div style={{ width: '100%', height: '350px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-glass)', marginBottom: '1rem' }}>
            <img 
              src={activeImg || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'} 
              alt={product.title} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {/* Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {product.images.map((img, idx) => (
                <div 
                  key={idx} 
                  style={{ 
                    width: '60px', 
                    height: '60px', 
                    borderRadius: 'var(--radius-sm)', 
                    overflow: 'hidden', 
                    cursor: 'pointer',
                    border: `2px solid ${activeImg === img.imageUrl ? 'var(--primary)' : 'transparent'}`
                  }}
                  onClick={() => setActiveImg(img.imageUrl)}
                >
                  <img src={img.imageUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Details Column */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {/* Vendor Details */}
          <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShoppingBag size={14} /> Sold by: {product.vendor ? product.vendor.shopName : 'Direct Seller'}
          </span>

          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem', fontWeight: 800 }}>{product.title}</h1>
          
          {/* Ratings & reviews count */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', color: '#F59E0B', alignItems: 'center' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <span key={star} style={{ fontSize: '1.25rem' }}>
                  {star <= Math.round(product.avgRating) ? '★' : '☆'}
                </span>
              ))}
            </div>
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{product.avgRating} / 5</span>
            <span style={{ color: 'var(--text-muted)' }}>|</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>{product.reviewCount || 0} reviews</span>
          </div>

          <div style={{ borderTop: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)', padding: '1.5rem 0', marginBottom: '1.5rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>Category</span>
            <span className="badge badge-info" style={{ marginBottom: '1rem', textTransform: 'none' }}>{product.category}</span>

            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>Price</span>
            <span style={{ fontSize: '2.25rem', fontWeight: 800, color: '#FFFFFF' }}>₹{product.price.toLocaleString()}</span>
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem' }}>
            {product.description || 'No description provided for this product.'}
          </p>

          {/* Action Row */}
          <div style={{ marginTop: 'auto' }}>
            {product.stock > 0 ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
                {token && userRole === 'CONSUMER' && (
                  <>
                    {/* Quantity selectors */}
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border-glass)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.03)' }}>
                      <button 
                        className="btn" 
                        style={{ padding: '0.5rem 1rem', background: 'transparent' }}
                        onClick={() => setQty(Math.max(1, qty - 1))}
                      >
                        -
                      </button>
                      <span style={{ width: '40px', textAlign: 'center', fontWeight: 600 }}>{qty}</span>
                      <button 
                        className="btn" 
                        style={{ padding: '0.5rem 1rem', background: 'transparent' }}
                        onClick={() => setQty(Math.min(product.stock, qty + 1))}
                      >
                        +
                      </button>
                    </div>

                    <button 
                      className="btn btn-primary" 
                      style={{ padding: '0.85rem 2rem' }}
                      onClick={() => onAddToCart(product.id, qty)}
                    >
                      <ShoppingCart size={18} /> Add to Cart
                    </button>
                  </>
                )}
                <span style={{ fontSize: '0.9rem', color: 'var(--success)', fontWeight: 500 }}>
                  ✓ {product.stock} items available in stock
                </span>
              </div>
            ) : (
              <div className="alert alert-danger" style={{ display: 'inline-flex', width: 'auto' }}>
                <AlertCircle size={18} /> Temporarily Out of Stock
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '3rem' }}>
        {/* Reviews List */}
        <div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} /> Ratings & Customer Reviews
          </h2>

          {product.reviews && product.reviews.length === 0 ? (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No reviews yet. Be the first to share your thoughts on this item!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {product.reviews.map((rev, idx) => (
                <div key={idx} className="glass-panel" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <User size={14} style={{ color: 'var(--primary)' }} /> {rev.consumer ? rev.consumer.name : 'Verified Customer'}
                    </span>
                    <div style={{ display: 'flex', color: '#F59E0B' }}>
                      {[1, 2, 3, 4, 5].map(s => (
                        <span key={s} style={{ fontSize: '0.8rem' }}>
                          {s <= rev.rating ? '★' : '☆'}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem' }}>{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Review (Consumer only) */}
        <div>
          {token && userRole === 'CONSUMER' ? (
            <div className="glass-panel" style={{ padding: '1.75rem' }}>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Write a Product Review</h3>
              
              {reviewError && <div className="alert alert-danger">{reviewError}</div>}
              {reviewSuccess && <div className="alert alert-success">{reviewSuccess}</div>}

              <form onSubmit={handleAddReview}>
                <div className="form-group">
                  <label className="form-label">Overall Rating</label>
                  <div style={{ display: 'flex', gap: '0.5rem', color: '#F59E0B', fontSize: '1.75rem', marginTop: '0.25rem' }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        style={{ background: 'none', border: 'none', color: '#F59E0B', cursor: 'pointer', fontSize: 'inherit' }}
                        onClick={() => setRating(star)}
                      >
                        {star <= rating ? '★' : '☆'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="rev-comment">Review Details</label>
                  <textarea
                    id="rev-comment"
                    className="form-control"
                    placeholder="Tell us what you liked or disliked about this product..."
                    rows="4"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%', padding: '0.75rem' }}
                  disabled={reviewSubmitting}
                >
                  {reviewSubmitting ? 'Posting Review...' : 'Submit Review'}
                </button>
              </form>
            </div>
          ) : (
            <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              ⚠️ You must be logged in as a <strong>Consumer</strong> to submit a product review.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
