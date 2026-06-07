import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import ServiceCard from '../components/ServiceCard';

export default function BookService() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    scheduledDate: '',
    scheduledTime: '09:00',
    address: '',
    notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getServices().then(setServices).catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) {
      setError('Please select a service');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await api.createBooking({
        serviceId: selected._id,
        ...form,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <div className="container narrow">
        <div className="section-header">
          <h1>Book a cleaning</h1>
          <p>Select a service and pick a time that works for you.</p>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="service-grid compact">
          {services.map((service) => (
            <ServiceCard
              key={service._id}
              service={service}
              selected={selected?._id === service._id}
              onSelect={setSelected}
            />
          ))}
        </div>

        <form className="book-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Date
              <input
                className="input"
                type="date"
                value={form.scheduledDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                required
              />
            </label>
            <label>
              Time
              <input
                className="input"
                type="time"
                value={form.scheduledTime}
                onChange={(e) => setForm({ ...form, scheduledTime: e.target.value })}
                required
              />
            </label>
          </div>
          <label>
            Service address
            <input
              className="input"
              type="text"
              placeholder="123 Main St, City"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              required
            />
          </label>
          <label>
            Notes (optional)
            <textarea
              className="input"
              rows={3}
              placeholder="Entry instructions, pets, focus areas..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? 'Booking...' : `Confirm booking${selected ? ` — $${selected.price}` : ''}`}
          </button>
        </form>
      </div>
    </div>
  );
}
