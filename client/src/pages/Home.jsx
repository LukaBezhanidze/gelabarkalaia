import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import ServiceCard from '../components/ServiceCard';

export default function Home() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getServices()
      .then(setServices)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Professional home cleaning</p>
            <h1>A spotless home, without the hassle.</h1>
            <p className="lead">
              Book trusted cleaners in minutes. Standard, deep, and move-in/move-out packages tailored to your home.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">Get started</Link>
              <Link to="/book" className="btn btn-ghost btn-lg">Book a clean</Link>
            </div>
          </div>
          <div className="hero-card">
            <h3>Why CasaClean?</h3>
            <ul>
              <li>Vetted, professional cleaners</li>
              <li>Flexible scheduling</li>
              <li>Transparent pricing</li>
              <li>Real-time booking status</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Our services</h2>
            <p>Choose the clean that fits your home.</p>
          </div>
          {error && <p className="error">{error}</p>}
          <div className="service-grid">
            {services.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
