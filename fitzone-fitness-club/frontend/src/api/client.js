import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fitzone_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      'Something went wrong. Please try again.';
    const fieldErrors = error?.response?.data?.fieldErrors || null;
    const status = error?.response?.status || 0;
    return Promise.reject({ status, message, fieldErrors, raw: error });
  }
);

export const fitzoneApi = {
  // Auth
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),

  // Public
  home: () => api.get('/public/home').then((r) => r.data),
  programs: (params) => api.get('/public/programs', { params }).then((r) => r.data),
  trainers: (featured = false) => api.get('/public/trainers', { params: { featured } }).then((r) => r.data),
  plans: () => api.get('/public/plans').then((r) => r.data),
  calculateBmi: (payload) => api.post('/public/bmi', payload).then((r) => r.data),
  submitEnquiry: (payload) => api.post('/public/enquiries', payload).then((r) => r.data),

  // Member
  getProfile: () => api.get('/member/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/member/profile', payload).then((r) => r.data),
  getMyMemberships: () => api.get('/member/memberships').then((r) => r.data),
  getMyBookings: () => api.get('/member/bookings').then((r) => r.data),
  createBooking: (payload) => api.post('/member/bookings', payload).then((r) => r.data),
  cancelBooking: (id) => api.post(`/member/bookings/${id}/cancel`).then((r) => r.data),
  getMyEnquiries: () => api.get('/member/enquiries').then((r) => r.data),

  // Payments (Razorpay-ready)
  razorpayStatus: () => api.get('/payments/razorpay/status').then((r) => r.data),
  createRazorpayOrder: (bookingId) => api.post('/payments/razorpay/create-order', { bookingId }).then((r) => r.data),
  verifyRazorpayPayment: (payload) => api.post('/payments/razorpay/verify', payload).then((r) => r.data),

  // Admin
  adminDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  adminUsers: () => api.get('/admin/users').then((r) => r.data),
  adminToggleUser: (id, enabled) => api.patch(`/admin/users/${id}/status`, { enabled }).then((r) => r.data),
  adminDeleteUser: (id) => api.delete(`/admin/users/${id}`).then((r) => r.data),

  adminTrainers: () => api.get('/admin/trainers').then((r) => r.data),
  adminCreateTrainer: (payload) => api.post('/admin/trainers', payload).then((r) => r.data),
  adminUpdateTrainer: (id, payload) => api.put(`/admin/trainers/${id}`, payload).then((r) => r.data),
  adminDeleteTrainer: (id) => api.delete(`/admin/trainers/${id}`).then((r) => r.data),

  adminPrograms: () => api.get('/admin/programs').then((r) => r.data),
  adminCreateProgram: (payload) => api.post('/admin/programs', payload).then((r) => r.data),
  adminUpdateProgram: (id, payload) => api.put(`/admin/programs/${id}`, payload).then((r) => r.data),
  adminDeleteProgram: (id) => api.delete(`/admin/programs/${id}`).then((r) => r.data),

  adminPlans: () => api.get('/admin/plans').then((r) => r.data),
  adminCreatePlan: (payload) => api.post('/admin/plans', payload).then((r) => r.data),
  adminUpdatePlan: (id, payload) => api.put(`/admin/plans/${id}`, payload).then((r) => r.data),
  adminDeletePlan: (id) => api.delete(`/admin/plans/${id}`).then((r) => r.data),

  adminBookings: () => api.get('/admin/bookings').then((r) => r.data),
  adminUpdateBookingStatus: (id, payload) => api.patch(`/admin/bookings/${id}/status`, payload).then((r) => r.data),
  adminMemberships: () => api.get('/admin/memberships').then((r) => r.data),
  adminUpdateMembership: (id, payload) => api.put(`/admin/memberships/${id}`, payload).then((r) => r.data),
  adminEnquiries: () => api.get('/admin/enquiries').then((r) => r.data),
  adminUpdateEnquiry: (id, payload) => api.patch(`/admin/enquiries/${id}`, payload).then((r) => r.data),
};
