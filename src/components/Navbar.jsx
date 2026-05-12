import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { cartCount, toggleCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="navbar glass">
      <div className="container nav-container">
        <Link to="/" className="brand">
          <span className="text-gradient-primary fw-bold">NEXA</span>
          <span className="text-muted fw-light">STORE</span>
        </Link>
        <nav className="nav-links">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/products" className="nav-link">Collections</Link>
          <Link to="/about" className="nav-link">About</Link>
        </nav>
        <div className="nav-actions">
          <form className="search-form" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Search..." 
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="btn-icon">
              <Search size={20} color="#fff" />
            </button>
          </form>
          <button className="btn-icon cart-btn" onClick={toggleCart}>
            <ShoppingBag size={20} color="#fff" />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          <button className="btn-icon mobile-menu-btn">
            <Menu size={24} color="#fff" />
          </button>
        </div>
      </div>
    </header>
  );
}
