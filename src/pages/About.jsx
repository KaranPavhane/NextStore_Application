import './About.css';

export default function About() {
  return (
    <div className="about-page container">
      <div className="about-header text-center">
        <h1 className="hero-title">
          About <span className="text-gradient-primary">NexaStore</span>
        </h1>
        <p className="text-muted hero-subtitle">
          Your premier destination for the ultimate next-generation tech gadgets and accessories.
        </p>
      </div>

      <div className="about-content">
        <div className="glass-panel about-card">
          <h2 className="text-gradient">Our Mission</h2>
          <p className="text-muted text-lg mt-3">
            At NexaStore, our mission is to redefine your digital lifestyle by providing access to the most innovative, high-quality technology products on the market. We believe that technology should be an elegant extension of your life, not merely a function.
          </p>
        </div>

        <div className="about-grid">
          <div className="glass-panel about-mission-card">
            <h3>Premium Selection</h3>
            <p className="text-muted">Every item in our collection is handpicked for exceptional quality, cutting-edge design, and outstanding performance.</p>
          </div>
          <div className="glass-panel about-mission-card">
            <h3>Global Delivery</h3>
            <p className="text-muted">We bring next-gen tech directly to your doorstep, ensuring a seamless experience wherever you are in the world.</p>
          </div>
          <div className="glass-panel about-mission-card">
            <h3>Expert Support 24/7</h3>
            <p className="text-muted">Our dedicated expert team is always here to help you get the absolute most out of your latest gadgets.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
