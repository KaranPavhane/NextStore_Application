import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, Star, ArrowLeft, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { allProducts } from '../data/products';
import './ProductDetails.css';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const product = allProducts.find(p => p.id === parseInt(id));

  if (!product) {
    return (
      <div className="container product-details-page page-not-found">
        <h2>Product not found</h2>
        <button className="btn-primary mt-4" onClick={() => navigate('/products')}>
          Back to Products
        </button>
      </div>
    );
  }

  const mockReviews = [
    { id: 101, user: 'Alex M.', rating: 5, date: 'October 12, 2025', comment: 'Absolutely brilliant product! The build quality is phenomenal and it works exactly as described. Worth every penny.' },
    { id: 102, user: 'Sarah J.', rating: 4, date: 'September 28, 2025', comment: 'Really good performance overall. Setup was mostly straightforward, though the unboxing experience could be slightly better.' },
    { id: 103, user: 'David K.', rating: 5, date: 'August 15, 2025', comment: 'I have tried many alternatives, but this stands out. The premium feel is undeniable. Highly recommended!' },
  ];

  return (
    <div className="product-details-page container fade-in">
      <button className="back-btn mb-4" onClick={() => navigate(-1)}>
        <ArrowLeft size={20} /> Back
      </button>

      <div className="details-grid">
        <div className="details-image-section">
          <div className="glass-panel image-wrapper">
            <img src={product.image} alt={product.title} className="details-image" />
          </div>
        </div>

        <div className="details-info-section">
          <span className="category-badge">{product.category}</span>
          <h1 className="details-title">{product.title}</h1>
          
          <div className="details-rating">
            <div className="stars">
              {[1, 2, 3, 4, 5].map(star => (
                <Star key={star} size={18} fill={star <= Math.round(product.rating) ? "#f59e0b" : "transparent"} color={star <= Math.round(product.rating) ? "#f59e0b" : "#666"} />
              ))}
            </div>
            <span className="rating-value">{product.rating}</span>
            <span className="review-count">({Math.floor(Math.random() * 200 + 50)} reviews)</span>
          </div>

          <p className="details-price">${product.price.toFixed(2)}</p>

          <p className="details-description text-muted">
            Experience the pinnacle of next-generation technology with the {product.title}. Engineered for uncompromising performance and draped in a premium aesthetic, this device seamlessly integrates into your digital workflow, elevating every interaction.
          </p>

          <div className="features-list mt-4 mb-4">
            <div className="feature-item">
              <ShieldCheck size={20} className="text-gradient-primary" />
              <span>2-Year Premium Warranty</span>
            </div>
            <div className="feature-item">
              <Truck size={20} className="text-gradient-primary" />
              <span>Free Express Worldwide Shipping</span>
            </div>
            <div className="feature-item">
              <RotateCcw size={20} className="text-gradient-primary" />
              <span>30-Day Hassle-Free Returns</span>
            </div>
          </div>

          <button className="btn-primary w-100 details-add-btn hover-lift" onClick={() => addToCart(product)}>
            <ShoppingCart size={20} /> Add to Cart
          </button>
        </div>
      </div>

      <div className="reviews-section glass-panel mt-5">
        <h2 className="mb-4">Customer Reviews</h2>
        
        <div className="reviews-summary mb-4">
          <div className="summary-score">
            <span className="score-large">{product.rating}</span>
            <span className="score-total">/ 5</span>
          </div>
          <div className="summary-stars">
            {[1, 2, 3, 4, 5].map(star => (
              <Star key={`sum-${star}`} size={24} fill={star <= Math.round(product.rating) ? "#f59e0b" : "transparent"} color={star <= Math.round(product.rating) ? "#f59e0b" : "#666"} />
            ))}
          </div>
          <p className="text-muted mt-2">Based on verified purchases</p>
        </div>

        <div className="reviews-list">
          {mockReviews.map(review => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <div className="review-user-info">
                  <div className="review-avatar">{review.user.charAt(0)}</div>
                  <div className="review-meta">
                    <span className="review-username">{review.user}</span>
                    <span className="review-date text-muted">{review.date}</span>
                  </div>
                </div>
                <div className="review-stars">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star key={`rev-${star}`} size={14} fill={star <= review.rating ? "#f59e0b" : "transparent"} color={star <= review.rating ? "#f59e0b" : "#666"} />
                  ))}
                </div>
              </div>
              <p className="review-comment text-muted">{review.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
