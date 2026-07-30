import * as api from './api';

export const bookingService = {
  getAll: () => api.getUserBookings(),
  getById: (id) => api.getBookingById(id),
  create: (data) => api.createBooking(data),
  update: (id, data) => api.updateBooking(id, data),
  cancel: (id, data) => api.cancelBooking(id, data),
  delete: (id) => api.deleteBooking(id),
};