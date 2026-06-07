const API_URL = import.meta.env.VITE_API_URL || '';

const getToken = () => localStorage.getItem('token');

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

export const api = {
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/api/auth/me'),
  getServices: () => request('/api/services'),
  getBookings: () => request('/api/bookings'),
  createBooking: (body) => request('/api/bookings', { method: 'POST', body: JSON.stringify(body) }),
  updateBookingStatus: (id, status) =>
    request(`/api/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  assignCleaner: (id, cleanerId) =>
    request(`/api/bookings/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ cleanerId }) }),
  getCleaners: () => request('/api/bookings/cleaners/list'),
  getUsers: () => request('/api/auth/users'),
  createStaff: (body) => request('/api/auth/staff', { method: 'POST', body: JSON.stringify(body) }),
};
