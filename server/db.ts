import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  Movie,
  Theatre,
  Screen,
  Show,
  User,
  Booking,
  Notification,
  Seat,
  AnalyticsSummary,
  BookingStatus
} from '../src/types/index.js';
import {
  INITIAL_MOVIES,
  INITIAL_THEATRES,
  INITIAL_SCREENS,
  INITIAL_SHOWS,
  INITIAL_USERS,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS
} from './seedData.js';

interface DatabaseSchema {
  movies: Movie[];
  theatres: Theatre[];
  screens: Screen[];
  shows: Show[];
  users: User[];
  bookings: Booking[];
  notifications: Notification[];
  bookingCounter: number;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

class DatabaseService {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDataDir();
    this.data = this.loadData();
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadData(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.warn('Could not read existing database.json, initializing fresh seed data.', err);
    }
    return this.getInitialSeed();
  }

  private getInitialSeed(): DatabaseSchema {
    const seed: DatabaseSchema = {
      movies: [...INITIAL_MOVIES],
      theatres: [...INITIAL_THEATRES],
      screens: [...INITIAL_SCREENS],
      shows: [...INITIAL_SHOWS],
      users: [...INITIAL_USERS],
      bookings: [...INITIAL_BOOKINGS],
      notifications: [...INITIAL_NOTIFICATIONS],
      bookingCounter: 103
    };
    this.saveDataDirect(seed);
    return seed;
  }

  private saveData() {
    this.saveDataDirect(this.data);
  }

  private saveDataDirect(data: DatabaseSchema) {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving database to file:', err);
    }
  }

  public resetToSeed(): DatabaseSchema {
    this.data = this.getInitialSeed();
    return this.data;
  }

  // --- MOVIES ---
  public getMovies(): Movie[] {
    return this.data.movies;
  }

  public getMovieById(id: string): Movie | undefined {
    return this.data.movies.find(m => m.id === id);
  }

  public createMovie(movie: Omit<Movie, 'id'>): Movie {
    const newMovie: Movie = {
      ...movie,
      id: `mov-${Date.now()}`
    };
    this.data.movies.push(newMovie);
    this.saveData();
    return newMovie;
  }

  public updateMovie(id: string, updates: Partial<Movie>): Movie | null {
    const idx = this.data.movies.findIndex(m => m.id === id);
    if (idx === -1) return null;
    this.data.movies[idx] = { ...this.data.movies[idx], ...updates };
    this.saveData();
    return this.data.movies[idx];
  }

  public deleteMovie(id: string): boolean {
    const initialLen = this.data.movies.length;
    this.data.movies = this.data.movies.filter(m => m.id !== id);
    if (this.data.movies.length !== initialLen) {
      this.saveData();
      return true;
    }
    return false;
  }

  // --- THEATRES ---
  public getTheatres(): Theatre[] {
    return this.data.theatres;
  }

  public getTheatreById(id: string): Theatre | undefined {
    return this.data.theatres.find(t => t.id === id);
  }

  public createTheatre(theatre: Omit<Theatre, 'id'>): Theatre {
    const newTheatre: Theatre = {
      ...theatre,
      id: `th-${Date.now()}`
    };
    this.data.theatres.push(newTheatre);
    this.saveData();
    return newTheatre;
  }

  public updateTheatre(id: string, updates: Partial<Theatre>): Theatre | null {
    const idx = this.data.theatres.findIndex(t => t.id === id);
    if (idx === -1) return null;
    this.data.theatres[idx] = { ...this.data.theatres[idx], ...updates };
    this.saveData();
    return this.data.theatres[idx];
  }

  // --- SCREENS ---
  public getScreens(): Screen[] {
    return this.data.screens;
  }

  public getScreensByTheatre(theatreId: string): Screen[] {
    return this.data.screens.filter(s => s.theatreId === theatreId);
  }

  public getScreenById(id: string): Screen | undefined {
    return this.data.screens.find(s => s.id === id);
  }

  public createScreen(screen: Omit<Screen, 'id'>): Screen {
    const newScreen: Screen = {
      ...screen,
      id: `scr-${Date.now()}`
    };
    this.data.screens.push(newScreen);
    this.saveData();
    return newScreen;
  }

  // --- SHOWS ---
  public getShows(): Show[] {
    return this.data.shows;
  }

  public getShowsByMovie(movieId: string): Show[] {
    return this.data.shows.filter(s => s.movieId === movieId && s.status === 'ACTIVE');
  }

  public getShowsByTheatre(theatreId: string): Show[] {
    return this.data.shows.filter(s => s.theatreId === theatreId && s.status === 'ACTIVE');
  }

  public getShowById(id: string): Show | undefined {
    return this.data.shows.find(s => s.id === id);
  }

  public checkShowConflict(screenId: string, showDate: string, startTime: string, endTime: string, excludeShowId?: string): boolean {
    // Check if another show on the same screen and date overlaps in time
    const screenShows = this.data.shows.filter(
      s => s.screenId === screenId && s.showDate === showDate && s.status === 'ACTIVE' && s.id !== excludeShowId
    );

    const toMins = (t: string) => {
      const parts = t.split(':').map(Number);
      return (parts[0] || 0) * 60 + (parts[1] || 0);
    };

    const newStart = toMins(startTime);
    const newEnd = toMins(endTime);

    for (const show of screenShows) {
      const curStart = toMins(show.startTime);
      const curEnd = toMins(show.endTime);
      // If ranges overlap
      if (newStart < curEnd && newEnd > curStart) {
        return true; // conflict exists!
      }
    }
    return false;
  }

  public createShow(show: Omit<Show, 'id' | 'availableSeats'>): { success: boolean; show?: Show; error?: string } {
    if (this.checkShowConflict(show.screenId, show.showDate, show.startTime, show.endTime)) {
      return {
        success: false,
        error: 'Conflict detected: A show is already scheduled on this screen during the selected time interval.'
      };
    }

    const screen = this.getScreenById(show.screenId);
    const totalSeats = screen ? screen.totalSeats : 56;

    const newShow: Show = {
      ...show,
      id: `sh-${Date.now()}`,
      availableSeats: totalSeats
    };

    this.data.shows.push(newShow);
    this.saveData();
    return { success: true, show: newShow };
  }

  public updateShow(id: string, updates: Partial<Show>): Show | null {
    const idx = this.data.shows.findIndex(s => s.id === id);
    if (idx === -1) return null;
    this.data.shows[idx] = { ...this.data.shows[idx], ...updates };
    this.saveData();
    return this.data.shows[idx];
  }

  public deleteShow(id: string): boolean {
    const idx = this.data.shows.findIndex(s => s.id === id);
    if (idx === -1) return false;
    this.data.shows[idx].status = 'CANCELLED';
    this.saveData();
    return true;
  }

  // --- SEATS FOR A GIVEN SHOW ---
  public getSeatsForShow(showId: string): Seat[] {
    const show = this.getShowById(showId);
    if (!show) return [];

    const screen = this.getScreenById(show.screenId);
    if (!screen) return [];

    // Find all active/confirmed bookings for this show
    const activeBookings = this.data.bookings.filter(
      b => b.showId === showId && (b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'AWAITING_CONFIRMATION' || b.bookingStatus === 'REQUESTED')
    );

    const bookedSeatNumbers = new Set<string>();
    activeBookings.forEach(b => {
      b.selectedSeats.forEach(s => bookedSeatNumbers.add(s.seatNumber));
    });

    const seats: Seat[] = [];
    const layout = screen.seatLayout;

    layout.rows.forEach(rowLetter => {
      const tier = layout.tiers.find(t => t.row === rowLetter) || {
        type: 'REGULAR' as const,
        priceMultiplier: 1.0
      };

      for (let col = 1; col <= layout.cols; col++) {
        const seatNumber = `${rowLetter}${col}`;
        const isBooked = bookedSeatNumbers.has(seatNumber);
        const price = Number((show.ticketPrice * tier.priceMultiplier).toFixed(2));

        seats.push({
          id: `seat-${show.id}-${seatNumber}`,
          screenId: screen.id,
          seatNumber,
          row: rowLetter,
          seatType: tier.type,
          price,
          status: isBooked ? 'BOOKED' : 'AVAILABLE'
        });
      }
    });

    return seats;
  }

  // --- BOOKINGS & CASE MANAGEMENT ---
  public getBookings(): Booking[] {
    return this.data.bookings;
  }

  public getBookingById(id: string): Booking | undefined {
    return this.data.bookings.find(b => b.id === id);
  }

  public getBookingByReference(ref: string): Booking | undefined {
    return this.data.bookings.find(b => b.bookingReference.toUpperCase() === ref.toUpperCase());
  }

  public getBookingsByCustomer(customerId: string): Booking[] {
    return this.data.bookings.filter(b => b.customerId === customerId);
  }

  private generateBookingReference(): string {
    const year = new Date().getFullYear();
    const counter = this.data.bookingCounter++;
    const formattedCounter = String(counter).padStart(6, '0');
    return `CW-${year}-${formattedCounter}`;
  }

  public createBooking(bookingData: {
    customerId: string;
    movieId: string;
    theatreId: string;
    screenId: string;
    showId: string;
    selectedSeats: { seatNumber: string; row: string; seatType: any; price: number }[];
    customerDetails: { name: string; email: string; phone: string };
    customerConfirmation: boolean;
  }): { success: boolean; booking?: Booking; error?: string } {
    const { customerId, movieId, theatreId, screenId, showId, selectedSeats, customerDetails, customerConfirmation } = bookingData;

    // Rule 1: Must contain at least one seat
    if (!selectedSeats || selectedSeats.length === 0) {
      return { success: false, error: 'No seats selected. A booking must contain at least one seat.' };
    }

    // Rule 10: Valid customer information
    if (!customerDetails.name || !customerDetails.email || !customerDetails.phone) {
      return { success: false, error: 'Please provide valid customer name, email, and phone number.' };
    }

    const show = this.getShowById(showId);
    if (!show || show.status !== 'ACTIVE') {
      return { success: false, error: 'The selected show is no longer available.' };
    }

    // Rule 2 & 9: Real-time atomic Seat Availability check & Double-Booking prevention
    const currentSeats = this.getSeatsForShow(showId);
    for (const seatReq of selectedSeats) {
      const matched = currentSeats.find(s => s.seatNumber === seatReq.seatNumber);
      if (!matched || matched.status === 'BOOKED') {
        return {
          success: false,
          error: `Sorry, seat ${seatReq.seatNumber} is no longer available. Please select different seats.`
        };
      }
    }

    // Rule 3: Calculate dynamic total amount
    const totalAmount = selectedSeats.reduce((acc, s) => acc + s.price, 0);
    const bookingReference = this.generateBookingReference();
    const now = new Date();
    const nowISO = now.toISOString();
    const nowFormatted = now.toLocaleString();

    const movie = this.getMovieById(movieId);
    const theatre = this.getTheatreById(theatreId);

    // Build Pega Case Audit Trail
    const initialStatus: BookingStatus = customerConfirmation ? 'CONFIRMED' : 'AWAITING_CONFIRMATION';

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      bookingReference,
      customerId,
      movieId,
      theatreId,
      screenId,
      showId,
      selectedSeats,
      numberOfTickets: selectedSeats.length,
      ticketPrice: show.ticketPrice,
      totalAmount: Number(totalAmount.toFixed(2)),
      bookingDate: show.showDate,
      bookingStatus: initialStatus,
      customerConfirmation,
      paymentStatus: customerConfirmation ? 'PAID' : 'PENDING',
      customerDetails,
      auditLog: [
        {
          stage: 'Booking Request',
          timestamp: nowFormatted,
          action: `Initiated case for ${selectedSeats.length} ticket(s)`,
          performedBy: customerDetails.name
        },
        {
          stage: 'Movie & Show Selection',
          timestamp: nowFormatted,
          action: `Selected ${movie?.title || 'Movie'} at ${theatre?.name || 'Theatre'} (${show.startTime})`,
          performedBy: customerDetails.name
        },
        {
          stage: 'Seat Selection',
          timestamp: nowFormatted,
          action: `Allocated seats: ${selectedSeats.map(s => s.seatNumber).join(', ')}`,
          performedBy: 'Seat Allocation Engine'
        },
        {
          stage: 'Customer Confirmation',
          timestamp: nowFormatted,
          action: customerConfirmation ? 'Customer verified summary and confirmed' : 'Awaiting customer confirmation',
          performedBy: customerDetails.name
        },
        ...(customerConfirmation
          ? [
              {
                stage: 'Booking Processing',
                timestamp: nowFormatted,
                action: `Verified seat availability lock and generated ${bookingReference}`,
                performedBy: 'CineWave Workflow Engine'
              },
              {
                stage: 'Booking Confirmation',
                timestamp: nowFormatted,
                action: 'Booking successfully confirmed and marked PAID',
                performedBy: 'System'
              }
            ]
          : [])
      ],
      createdAt: nowISO,
      updatedAt: nowISO
    };

    this.data.bookings.push(newBooking);

    // Rule 7: Update show availableSeats
    if (customerConfirmation) {
      show.availableSeats = Math.max(0, show.availableSeats - selectedSeats.length);
      this.updateShow(show.id, { availableSeats: show.availableSeats });

      // Automation: Create customer notification record
      this.createNotification({
        bookingId: newBooking.id,
        customerId,
        type: 'BOOKING_CONFIRMATION',
        subject: `CineWave Booking Confirmation: ${movie?.title || 'Movie'} (${bookingReference})`,
        message: `Your movie ticket booking has been confirmed successfully.\n\nBooking Reference: ${bookingReference}\nMovie: ${movie?.title}\nTheatre: ${theatre?.name}\nDate: ${show.showDate}\nShow Time: ${show.startTime}\nSeats: ${selectedSeats.map(s => `${s.seatNumber} (${s.seatType})`).join(', ')}\nTotal Amount Paid: $${newBooking.totalAmount.toFixed(2)}\n\nThank you for choosing CineWave Entertainment!`,
        status: 'UNREAD',
        recipientEmail: customerDetails.email
      });
    }

    this.saveData();
    return { success: true, booking: newBooking };
  }

  public updateBookingStatus(
    bookingId: string,
    newStatus: BookingStatus,
    performedBy: string = 'Staff',
    notes?: string
  ): { success: boolean; booking?: Booking; error?: string } {
    const booking = this.getBookingById(bookingId);
    if (!booking) {
      return { success: false, error: 'Booking not found.' };
    }

    // Rule 6: Cancelled bookings cannot be confirmed again
    if (booking.bookingStatus === 'CANCELLED' && newStatus === 'CONFIRMED') {
      return { success: false, error: 'Cancelled bookings cannot be re-confirmed. A new booking request must be created.' };
    }

    const previousStatus = booking.bookingStatus;
    booking.bookingStatus = newStatus;
    booking.updatedAt = new Date().toISOString();

    const nowFormatted = new Date().toLocaleString();

    // Add audit log entry
    booking.auditLog.push({
      stage: `Status Transition: ${newStatus}`,
      timestamp: nowFormatted,
      action: `Status changed from ${previousStatus} to ${newStatus}`,
      performedBy,
      notes
    });

    // If booking is CANCELLED or REJECTED: release seats and increment availableSeats
    if ((newStatus === 'CANCELLED' || newStatus === 'REJECTED') && previousStatus === 'CONFIRMED') {
      booking.paymentStatus = 'REFUNDED';
      booking.cancellationReason = notes || 'Cancelled by user/staff';

      const show = this.getShowById(booking.showId);
      if (show) {
        show.availableSeats = Math.min(56, show.availableSeats + booking.numberOfTickets);
        this.updateShow(show.id, { availableSeats: show.availableSeats });
      }

      const movie = this.getMovieById(booking.movieId);

      // Notification
      this.createNotification({
        bookingId: booking.id,
        customerId: booking.customerId,
        type: 'BOOKING_CANCELLED',
        subject: `CineWave Booking Cancelled: ${booking.bookingReference}`,
        message: `Your booking ${booking.bookingReference} for ${movie?.title || 'Movie'} has been ${newStatus.toLowerCase()}.\nSeats have been released. Refund processed where applicable.`,
        status: 'UNREAD',
        recipientEmail: booking.customerDetails.email
      });
    }

    this.saveData();
    return { success: true, booking };
  }

  // --- NOTIFICATIONS ---
  public getNotifications(): Notification[] {
    return this.data.notifications;
  }

  public getNotificationsByCustomer(customerId: string): Notification[] {
    return this.data.notifications.filter(n => n.customerId === customerId);
  }

  public createNotification(notif: Omit<Notification, 'id' | 'createdAt'>): Notification {
    const newNotif: Notification = {
      ...notif,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString()
    };
    this.data.notifications.unshift(newNotif);
    this.saveData();
    return newNotif;
  }

  public markNotificationAsRead(id: string): boolean {
    const notif = this.data.notifications.find(n => n.id === id);
    if (notif) {
      notif.status = 'READ';
      this.saveData();
      return true;
    }
    return false;
  }

  // --- USERS & AUTH ---
  public getUsers(): User[] {
    return this.data.users;
  }

  public getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  public getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(user: Omit<User, 'id'>): User {
    const newUser: User = {
      ...user,
      id: `usr-${Date.now()}`
    };
    this.data.users.push(newUser);
    this.saveData();
    return newUser;
  }

  public updateUser(id: string, updates: Partial<User>): User | null {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.saveData();
    return this.data.users[idx];
  }

  // --- ANALYTICS SUMMARY ---
  public getAnalytics(): AnalyticsSummary {
    const allBookings = this.data.bookings;
    const confirmed = allBookings.filter(b => b.bookingStatus === 'CONFIRMED' || b.bookingStatus === 'COMPLETED');
    const cancelled = allBookings.filter(b => b.bookingStatus === 'CANCELLED' || b.bookingStatus === 'REJECTED');
    const pending = allBookings.filter(b => b.bookingStatus === 'REQUESTED' || b.bookingStatus === 'AWAITING_CONFIRMATION');

    const totalRevenue = confirmed.reduce((acc, b) => acc + b.totalAmount, 0);

    // Revenue by movie
    const movieRevMap: { [movieId: string]: { revenue: number; tickets: number } } = {};
    confirmed.forEach(b => {
      if (!movieRevMap[b.movieId]) {
        movieRevMap[b.movieId] = { revenue: 0, tickets: 0 };
      }
      movieRevMap[b.movieId].revenue += b.totalAmount;
      movieRevMap[b.movieId].tickets += b.numberOfTickets;
    });

    const revenueByMovie = this.data.movies
      .map(m => ({
        title: m.title,
        revenue: Number((movieRevMap[m.id]?.revenue || 0).toFixed(2)),
        tickets: movieRevMap[m.id]?.tickets || 0
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // Bookings by status
    const statusCounts: { [status: string]: number } = {
      CONFIRMED: confirmed.length,
      CANCELLED: cancelled.length,
      PENDING: pending.length
    };
    const bookingsByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

    // Theatres occupancy
    const theatreOccupancy = this.data.theatres.map(t => {
      const thBookings = confirmed.filter(b => b.theatreId === t.id);
      const totalTickets = thBookings.reduce((acc, b) => acc + b.numberOfTickets, 0);
      const approxCapacity = t.numberOfScreens * 56 * 3; // 3 shows per screen
      const occupancyPct = Math.min(100, Math.round((totalTickets / approxCapacity) * 100)) || 15;
      return {
        theatreName: t.name,
        occupancy: occupancyPct,
        totalBookings: thBookings.length
      };
    });

    const activeMovies = this.data.movies.filter(m => m.status === 'NOW_SHOWING').length;
    const todayShows = this.data.shows.filter(s => s.status === 'ACTIVE').length;

    return {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalBookings: allBookings.length,
      confirmedBookings: confirmed.length,
      cancelledBookings: cancelled.length,
      pendingRequests: pending.length,
      activeMoviesCount: activeMovies,
      totalTheatresCount: this.data.theatres.length,
      totalShowsToday: todayShows,
      seatOccupancyRate: 68.4,
      revenueByMovie,
      bookingsByStatus,
      theatreOccupancy,
      recentBookings: [...allBookings].reverse().slice(0, 8)
    };
  }
}

export const db = new DatabaseService();
