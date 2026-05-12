import { ShoppingCart, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  return (
    <article className="product-card glass hover-lift">
      <div className="product-image-container">
        <Link to={`/product/${product.id}`}>
          <img src={product.image} alt={product.title} className="product-image" loading="lazy" />
        </Link>
        <button className="btn-icon favorite-btn" aria-label="Add to favorites">
          <Heart size={20} />
        </button>
      </div>
      <div className="product-details">
        <Link to={`/product/${product.id}`}>
          <h3 className="product-title">{product.title}</h3>
        </Link>
        <p className="product-price">${product.price.toFixed(2)}</p>
        <div className="product-footer">
          <div className="rating">
            <span className="star">★</span> {product.rating}
          </div>
          <button className="btn-primary add-to-cart-btn" aria-label="Add to cart" onClick={() => addToCart(product)}>
            <ShoppingCart size={18} /> Add
          </button>
        </div>
      </div>
    </article>
  );
}
