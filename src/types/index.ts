export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN';

export type MovieStatus = 'NOW_SHOWING' | 'UPCOMING' | 'ARCHIVED';

export interface Movie {
  id: string;
  title: string;
  description: string;
  genre: string;
  language: string;
  duration: number; // in minutes
  rating: number; // e.g. 8.6
  ageRating: string; // e.g. 'PG-13', 'R', 'U/A'
  releaseDate: string; // YYYY-MM-DD
  poster: string;
  backdrop: string;
  director: string;
  cast: string[];
  status: MovieStatus;
  trailerUrl?: string;
}

export type TheatreStatus = 'ACTIVE' | 'INACTIVE';

export interface Theatre {
  id: string;
  name: string;
  location: string;
  address: string;
  city: string;
  numberOfScreens: number;
  status: TheatreStatus;
  amenities: string[];
  imageUrl?: string;
}

export interface ScreenSeatTier {
  row: string;
  type: SeatType;
  priceMultiplier: number;
}

export interface ScreenLayout {
  rows: string[];
  cols: number;
  tiers: ScreenSeatTier[];
}

export interface Screen {
  id: string;
  theatreId: string;
  name: string;
  screenNumber: number;
  totalSeats: number;
  seatLayout: ScreenLayout;
  format?: '2D' | '3D' | 'IMAX 3D' | '4DX' | 'Dolby Atmos';
}

export type SeatType = 'REGULAR' | 'PREMIUM' | 'VIP';
export type SeatStatus = 'AVAILABLE' | 'SELECTED' | 'BOOKED';

export interface Seat {
  id: string;
  screenId: string;
  seatNumber: string;
  row: string;
  seatType: SeatType;
  price: number;
  status: SeatStatus;
}

export type ShowStatus = 'ACTIVE' | 'CANCELLED' | 'COMPLETED';

export interface Show {
  id: string;
  movieId: string;
  theatreId: string;
  screenId: string;
  showDate: string; // YYYY-MM-DD
  startTime: string; // e.g. "14:30"
  endTime: string; // e.g. "17:15"
  ticketPrice: number; // base regular price
  availableSeats: number;
  status: ShowStatus;
  format: '2D' | '3D' | 'IMAX 3D' | '4DX' | 'Dolby Atmos';
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export type BookingStatus =
  | 'DRAFT'
  | 'REQUESTED'
  | 'SHOW_SELECTED'
  | 'AWAITING_CONFIRMATION'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REJECTED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';

export interface SelectedSeatInfo {
  seatNumber: string;
  row: string;
  seatType: SeatType;
  price: number;
}

export interface CaseAuditEntry {
  stage: string;
  timestamp: string;
  action: string;
  performedBy: string;
  notes?: string;
}

export interface Booking {
  id: string;
  bookingReference: string; // e.g. "CW-2026-000001"
  customerId: string;
  movieId: string;
  theatreId: string;
  screenId: string;
  showId: string;
  selectedSeats: SelectedSeatInfo[];
  numberOfTickets: number;
  ticketPrice: number;
  totalAmount: number;
  bookingDate: string;
  bookingStatus: BookingStatus;
  customerConfirmation: boolean;
  paymentStatus: PaymentStatus;
  customerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  auditLog: CaseAuditEntry[];
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | 'BOOKING_CONFIRMATION'
  | 'BOOKING_CANCELLED'
  | 'BOOKING_STATUS_CHANGE'
  | 'SHOW_REMINDER'
  | 'SYSTEM_ALERT';

export type NotificationStatus = 'UNREAD' | 'READ' | 'SENT';

export interface Notification {
  id: string;
  bookingId?: string;
  customerId: string;
  type: NotificationType;
  subject: string;
  message: string;
  status: NotificationStatus;
  createdAt: string;
  recipientEmail?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
  phone?: string;
  avatar?: string;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  pendingRequests: number;
  activeMoviesCount: number;
  totalTheatresCount: number;
  totalShowsToday: number;
  seatOccupancyRate: number;
  revenueByMovie: { title: string; revenue: number; tickets: number }[];
  bookingsByStatus: { status: string; count: number }[];
  theatreOccupancy: { theatreName: string; occupancy: number; totalBookings: number }[];
  recentBookings: Booking[];
}
