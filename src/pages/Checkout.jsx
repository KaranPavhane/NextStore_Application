import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Info, MapPin, Search, Navigation } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MapContainer, TileLayer, Marker, useMapEvents, LayersControl, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './Checkout.css';

// Fix Leaflet marker icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const defaultCenter = [40.7128, -74.0060]; // NY coordinates

// Helper component to pan map to searched location
function MapController({ center }) {
  const map = useMap();
  React.useEffect(() => {
    map.flyTo(center, 14);
  }, [center, map]);
  return null;
}

// Helper component for clicking to drop a pin
function LocationMarker({ position, onPinDrop }) {
  useMapEvents({
    click(e) {
      onPinDrop(e.latlng.lat, e.latlng.lng);
    },
  });

  return position === null ? null : (
    <Marker position={position}></Marker>
  );
}

export default function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [isSuccess, setIsSuccess] = useState(false);
  const [emailPreviewUrl, setEmailPreviewUrl] = useState('');
  const [smsStatus, setSmsStatus] = useState('');
  
  // Map State
  const [markerPosition, setMarkerPosition] = useState(null);
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    mobileNumber: '',
    address: '',
    city: '',
    zipCode: '',
    cardNumber: '',
    expiry: '',
    cvv: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    
    const total = (cartTotal + (cartTotal * 0.08)).toFixed(2);

    try {
      // 1. Dispatch Actual Email via Node.js local Express Backend
      const emailRes = await fetch('http://localhost:3001/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          name: `${formData.firstName} ${formData.lastName}`,
          total: total,
          orderDetails: `${formData.address}, ${formData.city} ${formData.zipCode}`,
          items: cartItems
        })
      });
      const emailData = await emailRes.json();
      if (emailData.success) {
        setEmailPreviewUrl(emailData.previewUrl);
      }
    } catch (err) {
      console.error("Local Backend email error:", err);
    }

    // SMS logic removed per user request

    // Advance UI to successful state
    clearCart();
    setIsSuccess(true);
  };

  // 1. Get multiple Search Options (Names)
  const handleMapSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1`);
      const data = await response.json();
      setSearchResults(data || []);
      
      if (data.length === 0) {
        alert("Location not found! Please try a different query.");
      }
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setIsSearching(false);
    }
  };

  // 2. Select a location from the dropdown
  const selectSearchResult = (item) => {
    const newPos = { lat: parseFloat(item.lat), lng: parseFloat(item.lon) };
    setMapCenter(newPos);
    setMarkerPosition(newPos);
    setSearchResults([]); // Hide the dropdown
    setSearchQuery(item.display_name.split(',')[0]); // Update text visually
    
    setFormData(prev => ({
      ...prev,
      address: item.display_name,
      city: item.address?.city || item.address?.town || item.address?.village || item.address?.county || '',
      zipCode: item.address?.postcode || ''
    }));
  };

  // 3. User clicks directly on Map (Reverse Geocoding)
  const handleMapPinDrop = async (lat, lng) => {
    const newPos = { lat, lng };
    setMarkerPosition(newPos);
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`);
      const data = await response.json();
      
      if (data && data.address) {
        setFormData(prev => ({
          ...prev,
          address: data.display_name || `Map Pin: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
          city: data.address.city || data.address.town || data.address.village || data.address.county || '',
          zipCode: data.address.postcode || ''
        }));
      }
    } catch (err) {
      console.error('Reverse Geocoding failed', err);
    }
  };

  // 4. Use HTML5 Geolocation to Auto-Find the user
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const newPos = { lat: latitude, lng: longitude };
        setMapCenter(newPos);
        setMarkerPosition(newPos);
        
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`);
          const data = await response.json();
          
          if (data && data.address) {
            setFormData(prev => ({
              ...prev,
              address: data.display_name || `GPS Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              city: data.address.city || data.address.town || data.address.village || data.address.county || '',
              zipCode: data.address.postcode || ''
            }));
            setSearchQuery(data.display_name.split(',')[0]);
          }
        } catch (err) {
          console.error('GPS Reverse Geocoding failed', err);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Error getting location", error);
        alert("Unable to retrieve your location. Please ensure you have granted location permissions to this site.");
        setIsLocating(false);
      }
    );
  };

  if (isSuccess) {
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);
    const formattedDate = deliveryDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return (
      <div className="checkout-page container success-view fade-in">
        <div className="glass-panel success-card">
          <CheckCircle size={80} className="success-icon" />
          <h1 className="text-gradient">Order Placed Successfully!</h1>
          <p className="text-muted text-lg mt-3">
            Thank you for shopping with NexaStore. Your order has been confirmed and is now being processed.<br/>
            <span style={{color: '#8a2be2', fontWeight: 'bold', display: 'inline-block', marginTop: '10px'}}>
              Estimated Delivery: {formattedDate}
            </span>
          </p>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '12px', margin: '2rem 0', textAlign: 'left', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="mb-4">
              <p className="text-muted mb-2" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📧</span> 
                <span>Physical Email Sent to <strong className="text-foreground">{formData.email}</strong>!</span>
              </p>
              {emailPreviewUrl && (
                <a href={emailPreviewUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', padding: '0.5rem 1rem', background: '#8a2be2', color: '#fff', textDecoration: 'none', borderRadius: '6px', fontSize: '0.9rem', marginLeft: '2rem', transition: 'var(--transition)' }}>
                  ► Click to view your physical Email in Live Ethereal Inbox
                </a>
              )}
            </div>

          </div>
          <button className="btn-primary mt-2" onClick={() => navigate('/')}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page container empty-view fade-in">
        <div className="glass-panel text-center p-5">
          <Info size={48} className="mb-3 opacity-50" />
          <h2>Your cart is empty</h2>
          <p className="text-muted mt-2 mb-4">You need items in your cart to proceed to checkout.</p>
          <button className="btn-primary" onClick={() => navigate('/products')}>
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page container fade-in">
      <h1 className="page-title mb-4">Checkout</h1>
      
      <div className="checkout-grid">
        <div className="checkout-form-section">
          <form id="checkout-form" onSubmit={handlePlaceOrder}>
            
            {/* Map Selection Component */}
            <div className="glass-panel form-panel mb-4" style={{ padding: '0' }}>
              <div style={{ padding: '2rem' }}>
                <h3 className="panel-title mb-2" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: 'none', paddingBottom: '0.25rem' }}>
                  <MapPin size={24} className="text-gradient-primary" /> Select Delivery Location
                </h3>
                <p className="text-muted mb-4">
                  Search for your exact address and pick from the options, or click directly on the map. We will auto-fill your shipping details!
                </p>
                
                {/* Advanced Search Bar with Dropdown */}
                <div className="mb-4 search-form" style={{ padding: '0', background: 'transparent', position: 'relative' }}>
                  <div style={{ display: 'flex', width: '100%', gap: '0.5rem', alignItems: 'center' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                      <input 
                        type="text" 
                        placeholder="Search street, city, or landmark..." 
                        className="form-input w-100" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => { if(e.key === 'Enter') { e.preventDefault(); handleMapSearch(); } }}
                        style={{ padding: '0.875rem 1rem', paddingLeft: '2.5rem', width: '100%' }}
                      />
                      <Search size={18} color="#a0a0a0" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                    <button 
                      type="button" 
                      onClick={handleMapSearch} 
                      className="btn-primary"
                      disabled={isSearching}
                      style={{ padding: '0.875rem 1.5rem' }}
                    >
                      {isSearching ? 'Searching...' : 'Find Options'}
                    </button>
                  </div>
                  
                  {/* Results Dropdown Menu */}
                  {searchResults.length > 0 && (
                    <ul className="search-results-dropdown glass-panel">
                      {searchResults.map((item, idx) => (
                        <li key={idx} onClick={() => selectSearchResult(item)} className="search-result-item">
                          <MapPin size={16} className="text-muted flex-shrink-0 mt-1" />
                          <span>{item.display_name}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Current Location Quick Button */}
                  <div className="mt-2 mb-3" style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <button 
                      type="button" 
                      onClick={handleCurrentLocation}
                      disabled={isLocating}
                      style={{ 
                        background: 'rgba(138, 43, 226, 0.1)', 
                        border: '1px solid rgba(138, 43, 226, 0.3)', 
                        color: '#d881ff',
                        padding: '0.5rem 1rem',
                        borderRadius: '20px',
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.5rem', 
                        fontSize: '0.9rem', 
                        cursor: isLocating ? 'wait' : 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseOver={(e) => { if(!isLocating) e.target.style.background = 'rgba(138, 43, 226, 0.2)' }}
                      onMouseOut={(e) => { if(!isLocating) e.target.style.background = 'rgba(138, 43, 226, 0.1)' }}
                    >
                      <Navigation size={16} /> 
                      {isLocating ? 'Locating via GPS...' : 'Use my current GPS location'}
                    </button>
                  </div>
                </div>
                
                {/* Advanced Interactive Map */}
                <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', height: '400px' }} className="leaflet-container-wrapper">
                  <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
                    <MapController center={mapCenter} />
                    
                    <LayersControl position="topright">
                      <LayersControl.BaseLayer checked name="Dark Roadmap">
                        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" attribution='&copy; OpenStreetMap' />
                      </LayersControl.BaseLayer>
                      <LayersControl.BaseLayer name="Standard Roadmap">
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />
                      </LayersControl.BaseLayer>
                      <LayersControl.BaseLayer name="Satellite">
                        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" attribution="&copy; Esri" />
                      </LayersControl.BaseLayer>
                      <LayersControl.BaseLayer name="Terrain">
                        <TileLayer url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png" attribution="&copy; OpenTopoMap" />
                      </LayersControl.BaseLayer>
                    </LayersControl>

                    <LocationMarker position={markerPosition} onPinDrop={handleMapPinDrop} />
                  </MapContainer>
                </div>
              </div>
            </div>

            {/* Shipping Information */}
            <div className="glass-panel form-panel mb-4">
              <h3 className="panel-title">Shipping Details</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name</label>
                  <input required type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input required type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className="form-input" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email Address</label>
                  <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label>Mobile Number</label>
                  <input required type="tel" name="mobileNumber" placeholder="+1 (555) 000-0000" value={formData.mobileNumber} onChange={handleInputChange} className="form-input" />
                </div>
              </div>
              <div className="form-group">
                <label>Street Address</label>
                <input required type="text" name="address" value={formData.address} onChange={handleInputChange} className="form-input" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input required type="text" name="city" value={formData.city} onChange={handleInputChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label>ZIP / Postal Code</label>
                  <input required type="text" name="zipCode" value={formData.zipCode} onChange={handleInputChange} className="form-input" />
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="glass-panel form-panel">
              <h3 className="panel-title">Payment Details</h3>
              <div className="form-group">
                <label>Card Number</label>
                <input required type="text" name="cardNumber" placeholder="0000 0000 0000 0000" maxLength="19" value={formData.cardNumber} onChange={handleInputChange} className="form-input" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry Date (MM/YY)</label>
                  <input required type="text" name="expiry" placeholder="MM/YY" maxLength="5" value={formData.expiry} onChange={handleInputChange} className="form-input" />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input required type="text" name="cvv" placeholder="123" maxLength="4" value={formData.cvv} onChange={handleInputChange} className="form-input" />
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Order Summary */}
        <div className="checkout-summary-section">
          <div className="glass-panel summary-panel sticky-summary">
            <h3 className="panel-title">Order Summary</h3>
            
            <div className="summary-items">
              {cartItems.map(item => (
                <div key={item.id} className="summary-item">
                  <div className="summary-item-info">
                    <span className="summary-item-title">{item.title}</span>
                    <span className="summary-item-qty">Qty: {item.quantity}</span>
                  </div>
                  <span className="summary-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="summary-totals">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="summary-row">
                <span>Estimated Tax</span>
                <span>${(cartTotal * 0.08).toFixed(2)}</span>
              </div>
              <div className="summary-row total-row">
                <span>Total</span>
                <span className="text-gradient-primary">
                  ${(cartTotal + (cartTotal * 0.08)).toFixed(2)}
                </span>
              </div>
            </div>

            <button type="submit" form="checkout-form" className="btn-primary w-100 place-order-btn hover-lift">
              Place Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
