import {
  Movie,
  Theatre,
  Screen,
  Show,
  Seat,
  Booking,
  Notification,
  User,
  AnalyticsSummary,
  BookingStatus,
  Role
} from '../types/index.js';

const API_BASE = '/api';

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers
    },
    ...options
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }

  return res.json();
}

export const api = {
  // Movies
  getMovies: () => fetchJSON<Movie[]>(`${API_BASE}/movies`),
  getMovieById: (id: string) => fetchJSON<Movie>(`${API_BASE}/movies/${id}`),
  createMovie: (movie: Omit<Movie, 'id'>) =>
    fetchJSON<Movie>(`${API_BASE}/movies`, {
      method: 'POST',
      body: JSON.stringify(movie)
    }),
  updateMovie: (id: string, updates: Partial<Movie>) =>
    fetchJSON<Movie>(`${API_BASE}/movies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteMovie: (id: string) =>
    fetchJSON<{ success: boolean }>(`${API_BASE}/movies/${id}`, {
      method: 'DELETE'
    }),

  // Theatres
  getTheatres: () => fetchJSON<Theatre[]>(`${API_BASE}/theatres`),
  getTheatreById: (id: string) => fetchJSON<Theatre>(`${API_BASE}/theatres/${id}`),
  createTheatre: (theatre: Omit<Theatre, 'id'>) =>
    fetchJSON<Theatre>(`${API_BASE}/theatres`, {
      method: 'POST',
      body: JSON.stringify(theatre)
    }),
  updateTheatre: (id: string, updates: Partial<Theatre>) =>
    fetchJSON<Theatre>(`${API_BASE}/theatres/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Screens
  getScreens: () => fetchJSON<Screen[]>(`${API_BASE}/screens`),
  getScreensByTheatre: (theatreId: string) =>
    fetchJSON<Screen[]>(`${API_BASE}/screens/theatre/${theatreId}`),
  getScreenById: (id: string) => fetchJSON<Screen>(`${API_BASE}/screens/${id}`),
  createScreen: (screen: Omit<Screen, 'id'>) =>
    fetchJSON<Screen>(`${API_BASE}/screens`, {
      method: 'POST',
      body: JSON.stringify(screen)
    }),

  // Shows
  getShows: (params?: { movieId?: string; theatreId?: string; date?: string }) => {
    const query = new URLSearchParams();
    if (params?.movieId) query.set('movieId', params.movieId);
    if (params?.theatreId) query.set('theatreId', params.theatreId);
    if (params?.date) query.set('date', params.date);
    const qs = query.toString();
    return fetchJSON<Show[]>(`${API_BASE}/shows${qs ? `?${qs}` : ''}`);
  },
  getShowById: (id: string) => fetchJSON<Show>(`${API_BASE}/shows/${id}`),
  createShow: (show: Omit<Show, 'id' | 'availableSeats'>) =>
    fetchJSON<Show>(`${API_BASE}/shows`, {
      method: 'POST',
      body: JSON.stringify(show)
    }),
  updateShow: (id: string, updates: Partial<Show>) =>
    fetchJSON<Show>(`${API_BASE}/shows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),
  deleteShow: (id: string) =>
    fetchJSON<{ success: boolean }>(`${API_BASE}/shows/${id}`, {
      method: 'DELETE'
    }),

  // Seats for a Show
  getSeatsForShow: (showId: string) => fetchJSON<Seat[]>(`${API_BASE}/shows/${showId}/seats`),

  // Bookings
  getBookings: () => fetchJSON<Booking[]>(`${API_BASE}/bookings`),
  getBookingById: (id: string) => fetchJSON<Booking>(`${API_BASE}/bookings/${id}`),
  getBookingByReference: (ref: string) =>
    fetchJSON<Booking>(`${API_BASE}/bookings/reference/${encodeURIComponent(ref)}`),
  getBookingsByCustomer: (customerId: string) =>
    fetchJSON<Booking[]>(`${API_BASE}/bookings/customer/${customerId}`),
  createBooking: (bookingData: {
    customerId: string;
    movieId: string;
    theatreId: string;
    screenId: string;
    showId: string;
    selectedSeats: { seatNumber: string; row: string; seatType: any; price: number }[];
    customerDetails: { name: string; email: string; phone: string };
    customerConfirmation: boolean;
  }) =>
    fetchJSON<Booking>(`${API_BASE}/bookings`, {
      method: 'POST',
      body: JSON.stringify(bookingData)
    }),
  updateBookingStatus: (
    id: string,
    status: BookingStatus,
    performedBy: string = 'User',
    notes?: string
  ) =>
    fetchJSON<Booking>(`${API_BASE}/bookings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, performedBy, notes })
    }),

  // Notifications
  getNotifications: () => fetchJSON<Notification[]>(`${API_BASE}/notifications`),
  getNotificationsByCustomer: (customerId: string) =>
    fetchJSON<Notification[]>(`${API_BASE}/notifications/customer/${customerId}`),
  markNotificationAsRead: (id: string) =>
    fetchJSON<{ success: boolean }>(`${API_BASE}/notifications/${id}/read`, {
      method: 'PUT'
    }),

  // Auth & Users
  getUsers: () => fetchJSON<User[]>(`${API_BASE}/users`),
  login: (email: string) =>
    fetchJSON<{ user: User; token: string }>(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email })
    }),
  register: (data: { name: string; email: string; role?: Role; phone?: string }) =>
    fetchJSON<{ user: User; token: string }>(`${API_BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),

  // Analytics
  getAnalytics: () => fetchJSON<AnalyticsSummary>(`${API_BASE}/analytics`),

  // Reset Data
  resetDemoData: () =>
    fetchJSON<{ success: boolean; message: string }>(`${API_BASE}/reset-data`, {
      method: 'POST'
    })
};
