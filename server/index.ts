import express from 'express';
import cors from 'cors';
import { db } from './db.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'CineWave API Engine', time: new Date().toISOString() });
});

// --- MOVIES ---
app.get('/api/movies', (req, res) => {
  try {
    const movies = db.getMovies();
    res.json(movies);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/movies/:id', (req, res) => {
  const movie = db.getMovieById(req.params.id);
  if (!movie) return res.status(404).json({ error: 'Movie not found' });
  res.json(movie);
});

app.post('/api/movies', (req, res) => {
  try {
    const movie = db.createMovie(req.body);
    res.status(201).json(movie);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/movies/:id', (req, res) => {
  const updated = db.updateMovie(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Movie not found' });
  res.json(updated);
});

app.delete('/api/movies/:id', (req, res) => {
  const success = db.deleteMovie(req.params.id);
  if (!success) return res.status(404).json({ error: 'Movie not found' });
  res.json({ success: true, message: 'Movie deleted successfully' });
});

// --- THEATRES ---
app.get('/api/theatres', (req, res) => {
  try {
    const theatres = db.getTheatres();
    res.json(theatres);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/theatres/:id', (req, res) => {
  const theatre = db.getTheatreById(req.params.id);
  if (!theatre) return res.status(404).json({ error: 'Theatre not found' });
  res.json(theatre);
});

app.post('/api/theatres', (req, res) => {
  try {
    const theatre = db.createTheatre(req.body);
    res.status(201).json(theatre);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/api/theatres/:id', (req, res) => {
  const updated = db.updateTheatre(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Theatre not found' });
  res.json(updated);
});

// --- SCREENS ---
app.get('/api/screens', (req, res) => {
  res.json(db.getScreens());
});

app.get('/api/screens/theatre/:theatreId', (req, res) => {
  res.json(db.getScreensByTheatre(req.params.theatreId));
});

app.get('/api/screens/:id', (req, res) => {
  const screen = db.getScreenById(req.params.id);
  if (!screen) return res.status(404).json({ error: 'Screen not found' });
  res.json(screen);
});

app.post('/api/screens', (req, res) => {
  try {
    const screen = db.createScreen(req.body);
    res.status(201).json(screen);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// --- SHOWS ---
app.get('/api/shows', (req, res) => {
  const { movieId, theatreId, date } = req.query;
  let shows = db.getShows();

  if (movieId) {
    shows = shows.filter(s => s.movieId === movieId);
  }
  if (theatreId) {
    shows = shows.filter(s => s.theatreId === theatreId);
  }
  if (date) {
    shows = shows.filter(s => s.showDate === date);
  }

  res.json(shows);
});

app.get('/api/shows/movie/:movieId', (req, res) => {
  res.json(db.getShowsByMovie(req.params.movieId));
});

app.get('/api/shows/theatre/:theatreId', (req, res) => {
  res.json(db.getShowsByTheatre(req.params.theatreId));
});

app.get('/api/shows/:id', (req, res) => {
  const show = db.getShowById(req.params.id);
  if (!show) return res.status(404).json({ error: 'Show not found' });
  res.json(show);
});

app.post('/api/shows', (req, res) => {
  const result = db.createShow(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  res.status(201).json(result.show);
});

app.put('/api/shows/:id', (req, res) => {
  const updated = db.updateShow(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Show not found' });
  res.json(updated);
});

app.delete('/api/shows/:id', (req, res) => {
  const success = db.deleteShow(req.params.id);
  if (!success) return res.status(404).json({ error: 'Show not found' });
  res.json({ success: true, message: 'Show cancelled' });
});

// --- SEATS FOR A SHOW ---
app.get('/api/shows/:id/seats', (req, res) => {
  const seats = db.getSeatsForShow(req.params.id);
  res.json(seats);
});

// --- BOOKINGS ---
app.get('/api/bookings', (req, res) => {
  res.json(db.getBookings());
});

app.get('/api/bookings/reference/:ref', (req, res) => {
  const booking = db.getBookingByReference(req.params.ref);
  if (!booking) return res.status(404).json({ error: 'Booking reference not found' });
  res.json(booking);
});

app.get('/api/bookings/customer/:customerId', (req, res) => {
  res.json(db.getBookingsByCustomer(req.params.customerId));
});

app.get('/api/bookings/:id', (req, res) => {
  const booking = db.getBookingById(req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  res.json(booking);
});

app.post('/api/bookings', (req, res) => {
  const result = db.createBooking(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  res.status(201).json(result.booking);
});

app.put('/api/bookings/:id/status', (req, res) => {
  const { status, performedBy, notes } = req.body;
  const result = db.updateBookingStatus(req.params.id, status, performedBy, notes);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  res.json(result.booking);
});

// --- NOTIFICATIONS ---
app.get('/api/notifications', (req, res) => {
  res.json(db.getNotifications());
});

app.get('/api/notifications/customer/:customerId', (req, res) => {
  res.json(db.getNotificationsByCustomer(req.params.customerId));
});

app.put('/api/notifications/:id/read', (req, res) => {
  const success = db.markNotificationAsRead(req.params.id);
  res.json({ success });
});

// --- USERS & AUTH ---
app.get('/api/users', (req, res) => {
  res.json(db.getUsers());
});

app.post('/api/auth/login', (req, res) => {
  const { email } = req.body;
  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or user not found' });
  }
  res.json({ user, token: `jwt-mock-${user.id}-${Date.now()}` });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, role, phone } = req.body;
  const existing = db.getUserByEmail(email);
  if (existing) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }
  const user = db.createUser({
    name,
    email,
    role: role || 'CUSTOMER',
    status: 'ACTIVE',
    phone: phone || ''
  });
  res.status(201).json({ user, token: `jwt-mock-${user.id}-${Date.now()}` });
});

// --- ANALYTICS ---
app.get('/api/analytics', (req, res) => {
  res.json(db.getAnalytics());
});

// --- RESET DEMO DATA ---
app.post('/api/reset-data', (req, res) => {
  db.resetToSeed();
  res.json({ success: true, message: 'Database reset to initial demo state' });
});

app.listen(PORT, () => {
  console.log(`🚀 CineWave Backend API Server running on http://localhost:${PORT}`);
});
