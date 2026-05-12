import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import './Products.css';

import { allProducts } from '../data/products';

export default function Products() {
  const [searchParams] = useSearchParams();
  const querySearch = searchParams.get('search') || '';
  
  const [filterCategory, setFilterCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('featured');

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...allProducts];

    // 1. Apply Search
    if (querySearch) {
      const lowerQuery = querySearch.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(lowerQuery) || 
        p.category.toLowerCase().includes(lowerQuery)
      );
    }

    // 2. Apply Category Filter
    if (filterCategory !== 'All') {
      result = result.filter(p => p.category === filterCategory);
    }

    // 3. Apply Sort
    switch (sortOrder) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'featured':
      default:
        result.sort((a, b) => a.id - b.id);
        break;
    }

    return result;
  }, [querySearch, filterCategory, sortOrder]);

  return (
    <div className="products-page container">
      <header className="products-header">
        <div>
          <h1 className="page-title">
            {querySearch ? `Search Results for "${querySearch}"` : 'All Collections'}
          </h1>
          <p className="text-muted">Explore our full line of premium devices.</p>
        </div>
        <div className="products-controls">
          <select 
            className="btn-secondary glass custom-select" 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Accessories">Accessories</option>
            <option value="Audio">Audio</option>
            <option value="Displays">Displays</option>
            <option value="VR/AR">VR/AR</option>
          </select>

          <select 
            className="btn-secondary glass custom-select" 
            value={sortOrder} 
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="featured">Sort By: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </header>

      {filteredAndSortedProducts.length > 0 ? (
        <div className="product-grid main-grid">
          {filteredAndSortedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state glass">
          <h2>No products found</h2>
          <p className="text-muted">Try adjusting your search or filter criteria.</p>
          <button 
            className="btn-primary" 
            style={{ marginTop: '1.5rem' }}
            onClick={() => { setFilterCategory('All'); setSortOrder('featured'); }}
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
