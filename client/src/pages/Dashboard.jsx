import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import BookingCard from '../components/BookingCard';

export default function Dashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [cleaners, setCleaners] = useState([]);
  const [users, setUsers] = useState([]);
  const [staffForm, setStaffForm] = useState({ name: '', email: '', password: '', role: 'cleaner' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadBookings = useCallback(async () => {
    try {
      const data = await api.getBookings();
      setBookings(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    if (user.role === 'admin') {
      api.getCleaners().then(setCleaners).catch(() => {});
      api.getUsers().then(setUsers).catch(() => {});
    }
  }, [user, loadBookings]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateBookingStatus(id, status);
      setMessage('Booking updated');
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAssign = async (id, cleanerId) => {
    try {
      await api.assignCleaner(id, cleanerId);
      setMessage('Cleaner assigned');
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.createStaff(staffForm);
      setMessage(`${staffForm.role} account created`);
      setStaffForm({ name: '', email: '', password: '', role: 'cleaner' });
      api.getCleaners().then(setCleaners);
      api.getUsers().then(setUsers);
    } catch (err) {
      setError(err.message);
    }
  };

  const titles = {
    customer: 'My bookings',
    cleaner: 'Assigned jobs',
    admin: 'All bookings',
  };

  return (
    <div className="section">
      <div className="container">
        <div className="section-header row-between">
          <div>
            <h1>{titles[user.role]}</h1>
            <p className="muted">Signed in as {user.name} ({user.role})</p>
          </div>
          {user.role === 'customer' && (
            <Link to="/book" className="btn btn-primary">New booking</Link>
          )}
        </div>

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        {bookings.length === 0 ? (
          <div className="empty-state">
            <p>No bookings yet.</p>
            {user.role === 'customer' && (
              <Link to="/book" className="btn btn-primary">Book your first clean</Link>
            )}
          </div>
        ) : (
          <div className="booking-grid">
            {bookings.map((booking) => (
              <BookingCard
                key={booking._id}
                booking={booking}
                cleaners={cleaners}
                showAssign={user.role === 'admin'}
                onAssign={handleAssign}
                onStatusChange={
                  user.role === 'customer' ||
                  user.role === 'cleaner' ||
                  user.role === 'admin'
                    ? handleStatusChange
                    : null
                }
              />
            ))}
          </div>
        )}

        {user.role === 'admin' && (
          <div className="admin-panel">
            <h2>Team management</h2>
            <div className="admin-grid">
              <form className="auth-card" onSubmit={handleCreateStaff}>
                <h3>Add staff member</h3>
                <label>
                  Name
                  <input className="input" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} required />
                </label>
                <label>
                  Email
                  <input className="input" type="email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} required />
                </label>
                <label>
                  Password
                  <input className="input" type="password" minLength={6} value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} required />
                </label>
                <label>
                  Role
                  <select className="input" value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}>
                    <option value="cleaner">Cleaner</option>
                    <option value="admin">Admin</option>
                  </select>
                </label>
                <button type="submit" className="btn btn-primary">Create account</button>
              </form>

              <div className="auth-card">
                <h3>All users ({users.length})</h3>
                <ul className="user-list">
                  {users.map((u) => (
                    <li key={u.id}>
                      <strong>{u.name}</strong>
                      <span>{u.email}</span>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
