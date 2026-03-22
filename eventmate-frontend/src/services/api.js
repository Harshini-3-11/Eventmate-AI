import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) { localStorage.clear(); window.location.href = '/login'; }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: d => API.post('/auth/register', d),
  login:    d => API.post('/auth/login', d),
};

export const eventAPI = {
  getAll:      ()      => API.get('/events/public/all'),
  getById:     id      => API.get(`/events/public/${id}`),
  search:      q       => API.get(`/events/public/search?q=${q}`),
  byCategory:  cat     => API.get(`/events/public/category/${cat}`),
  create:      d       => API.post('/events', d),
  update:      (id, d) => API.put(`/events/${id}`, d),
  delete:      id      => API.delete(`/events/${id}`),
  getMyEvents: ()      => API.get('/organizer/events'),
};

export const seatAPI = {
  getByEvent: eventId => API.get(`/seats/event/${eventId}`),
  reserve:    seatIds => API.post('/seats/reserve', seatIds),
  release:    seatIds => API.post('/seats/release', seatIds),
};

export const bookingAPI = {
  create:     d       => API.post('/bookings', d),
  getMy:      ()      => API.get('/bookings/my'),
  getById:    id      => API.get(`/bookings/${id}`),
  cancel:     id      => API.put(`/bookings/${id}/cancel`),
  getAll:     ()      => API.get('/bookings/admin/all'),
  getByEvent: eventId => API.get(`/bookings/event/${eventId}`),
};

export const paymentAPI = {
  getQR:   bookingId => API.get(`/payments/qr/${bookingId}`),
  process: d         => API.post('/payments/process', d),
};

export const notificationAPI = {
  getAll:         () => API.get('/notifications'),
  markRead:       id => API.put(`/notifications/${id}/read`),
  markAllRead:    () => API.put('/notifications/read-all'),
  getUnreadCount: () => API.get('/notifications/unread-count'),
};

export const reviewAPI = {
  create:      d        => API.post('/reviews', d),
  getAll:      ()       => API.get('/reviews/all'),
  getByEvent:  eventId  => API.get(`/reviews/event/${eventId}`),
  getMy:       ()       => API.get('/reviews/my'),
};

export const adminAPI = {
  getDashboard:  ()         => API.get('/admin/dashboard'),
  getAllEvents:   ()         => API.get('/admin/events/all'),
  approveEvent:  (id, act)  => API.put(`/admin/events/${id}/approve?action=${act}`),
  getUsers:      ()         => API.get('/admin/users'),
  deleteUser:    id         => API.delete(`/admin/users/${id}`),
  getAllBookings: ()         => API.get('/bookings/admin/all'),
};

export const userAPI = {
  getProfile:    () => API.get('/user/profile'),
  updateProfile: d  => API.put('/user/profile', d),
};

export default API;
