import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import './Home.css';

const featuredProducts = [
  { id: 1, title: 'Quantum VR Headset', price: 499.99, image: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=500&q=80', rating: 4.8 },
  { id: 2, title: 'Neon Mechanical Keyboard', price: 159.00, image: 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=500&q=80', rating: 4.9 },
  { id: 3, title: 'Acoustic Noise-Cancelling Headphones', price: 299.50, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', rating: 4.7 }
];

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text glass-panel">
            <h1 className="hero-title">
              Experience <span className="text-gradient-primary">Next-Gen</span> Tech.
            </h1>
            <p className="hero-subtitle text-muted">
              Elevate your digital lifestyle with our curated collection of premium gadgets.
            </p>
            <div className="hero-cta">
              <Link to="/products" className="btn-primary hover-lift">
                Shop Collection <ArrowRight className="inline-icon" size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="featured-section container">
        <div className="section-header">
          <h2 className="section-title">Trending Now</h2>
          <Link to="/products" className="view-all-link">View All</Link>
        </div>
        
        <div className="product-grid">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
