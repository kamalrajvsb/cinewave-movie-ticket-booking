import React, { useState, useEffect } from 'react';
import {
  Movie,
  Theatre,
  Screen,
  Show,
  User,
  Booking,
  AnalyticsSummary,
  MovieStatus,
  TheatreStatus
} from '../types/index.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import {
  ShieldAlert,
  Film,
  MapPin,
  Calendar,
  Users,
  TrendingUp,
  DollarSign,
  Plus,
  Edit2,
  Trash2,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  Ticket
} from 'lucide-react';
import { getDateString } from '../../server/seedData.js';

interface Props {
  movies: Movie[];
  theatres: Theatre[];
  screens: Screen[];
  shows: Show[];
  onRefreshData: () => Promise<void>;
}

export const AdminDashboardPage: React.FC<Props> = ({
  movies,
  theatres,
  screens,
  shows,
  onRefreshData
}) => {
  const { currentUser } = useAuth();
  const { showToast, refreshNotifications } = useNotifications();

  const [activeTab, setActiveTab] = useState<'analytics' | 'movies' | 'theatres' | 'shows' | 'users'>('analytics');
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Movie Modal Form
  const [isMovieModalOpen, setIsMovieModalOpen] = useState<boolean>(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [movieForm, setMovieForm] = useState({
    title: '',
    description: '',
    genre: 'Action, Sci-Fi',
    language: 'English',
    duration: 150,
    rating: 8.5,
    ageRating: 'PG-13',
    releaseDate: getDateString(0),
    poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    director: 'Director Name',
    cast: 'Lead Actor, Co-Star',
    status: 'NOW_SHOWING' as MovieStatus
  });

  // Theatre Modal Form
  const [isTheatreModalOpen, setIsTheatreModalOpen] = useState<boolean>(false);
  const [editingTheatre, setEditingTheatre] = useState<Theatre | null>(null);
  const [theatreForm, setTheatreForm] = useState({
    name: '',
    location: '',
    address: '',
    city: 'Metro City',
    numberOfScreens: 3,
    status: 'ACTIVE' as TheatreStatus,
    amenities: 'IMAX 3D, Dolby Atmos, VIP Lounge'
  });

  // Show Modal Form (with overlap validation)
  const [isShowModalOpen, setIsShowModalOpen] = useState<boolean>(false);
  const [showFormError, setShowFormError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState({
    movieId: movies[0]?.id || '',
    theatreId: theatres[0]?.id || '',
    screenId: screens[0]?.id || '',
    showDate: getDateString(0),
    startTime: '14:00',
    endTime: '17:00',
    ticketPrice: 15,
    format: 'IMAX 3D' as const
  });

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [analyticsData, userList] = await Promise.all([
        api.getAnalytics(),
        api.getUsers()
      ]);
      setAnalytics(analyticsData);
      setUsers(userList);
    } catch (err) {
      console.warn('Error loading admin analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Reset Demo Data
  const handleResetData = async () => {
    if (window.confirm('Reset database to pristine sample demonstration state?')) {
      try {
        await api.resetDemoData();
        showToast('success', 'Database Reset', 'Demo database re-seeded successfully.');
        await onRefreshData();
        await loadData();
        await refreshNotifications();
      } catch (err: any) {
        showToast('error', 'Reset Failed', err.message);
      }
    }
  };

  // Movie Handlers
  const handleOpenAddMovie = () => {
    setEditingMovie(null);
    setMovieForm({
      title: '',
      description: '',
      genre: 'Action, Sci-Fi',
      language: 'English',
      duration: 150,
      rating: 8.5,
      ageRating: 'PG-13',
      releaseDate: getDateString(0),
      poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
      backdrop: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
      director: 'Director Name',
      cast: 'Lead Actor, Co-Star',
      status: 'NOW_SHOWING'
    });
    setIsMovieModalOpen(true);
  };

  const handleOpenEditMovie = (movie: Movie) => {
    setEditingMovie(movie);
    setMovieForm({
      title: movie.title,
      description: movie.description,
      genre: movie.genre,
      language: movie.language,
      duration: movie.duration,
      rating: movie.rating,
      ageRating: movie.ageRating,
      releaseDate: movie.releaseDate,
      poster: movie.poster,
      backdrop: movie.backdrop,
      director: movie.director,
      cast: movie.cast.join(', '),
      status: movie.status
    });
    setIsMovieModalOpen(true);
  };

  const handleSaveMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        title: movieForm.title,
        description: movieForm.description,
        genre: movieForm.genre,
        language: movieForm.language,
        duration: Number(movieForm.duration),
        rating: Number(movieForm.rating),
        ageRating: movieForm.ageRating,
        releaseDate: movieForm.releaseDate,
        poster: movieForm.poster,
        backdrop: movieForm.backdrop,
        director: movieForm.director,
        cast: movieForm.cast.split(',').map(s => s.trim()),
        status: movieForm.status
      };

      if (editingMovie) {
        await api.updateMovie(editingMovie.id, payload);
        showToast('success', 'Movie Updated', `${payload.title} updated successfully.`);
      } else {
        await api.createMovie(payload);
        showToast('success', 'Movie Created', `${payload.title} added to catalogue.`);
      }
      setIsMovieModalOpen(false);
      await onRefreshData();
      await loadData();
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Could not save movie');
    }
  };

  const handleDeleteMovie = async (movieId: string) => {
    if (window.confirm('Are you sure you want to remove this movie?')) {
      try {
        await api.deleteMovie(movieId);
        showToast('success', 'Movie Deleted', 'Movie removed from database');
        await onRefreshData();
        await loadData();
      } catch (err: any) {
        showToast('error', 'Error', err.message);
      }
    }
  };

  // Theatre Handlers
  const handleOpenAddTheatre = () => {
    setEditingTheatre(null);
    setTheatreForm({
      name: '',
      location: '',
      address: '',
      city: 'Metro City',
      numberOfScreens: 3,
      status: 'ACTIVE',
      amenities: 'IMAX 3D, Dolby Atmos, VIP Lounge'
    });
    setIsTheatreModalOpen(true);
  };

  const handleOpenEditTheatre = (theatre: Theatre) => {
    setEditingTheatre(theatre);
    setTheatreForm({
      name: theatre.name,
      location: theatre.location,
      address: theatre.address,
      city: theatre.city,
      numberOfScreens: theatre.numberOfScreens,
      status: theatre.status,
      amenities: theatre.amenities.join(', ')
    });
    setIsTheatreModalOpen(true);
  };

  const handleSaveTheatre = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: theatreForm.name,
        location: theatreForm.location,
        address: theatreForm.address,
        city: theatreForm.city,
        numberOfScreens: Number(theatreForm.numberOfScreens),
        status: theatreForm.status,
        amenities: theatreForm.amenities.split(',').map(s => s.trim())
      };

      if (editingTheatre) {
        await api.updateTheatre(editingTheatre.id, payload);
        showToast('success', 'Theatre Updated', `${payload.name} updated.`);
      } else {
        await api.createTheatre(payload);
        showToast('success', 'Theatre Added', `${payload.name} created successfully.`);
      }
      setIsTheatreModalOpen(false);
      await onRefreshData();
      await loadData();
    } catch (err: any) {
      showToast('error', 'Error', err.message);
    }
  };

  // Show Handlers with Conflict Check
  const handleOpenAddShow = () => {
    setShowFormError(null);
    setShowForm({
      movieId: movies[0]?.id || '',
      theatreId: theatres[0]?.id || '',
      screenId: screens[0]?.id || '',
      showDate: getDateString(0),
      startTime: '14:00',
      endTime: '17:00',
      ticketPrice: 15,
      format: 'IMAX 3D'
    });
    setIsShowModalOpen(true);
  };

  const handleSaveShow = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowFormError(null);

    // Validate times
    if (showForm.startTime >= showForm.endTime) {
      setShowFormError('Start time must be before end time.');
      return;
    }

    try {
      await api.createShow({
        movieId: showForm.movieId,
        theatreId: showForm.theatreId,
        screenId: showForm.screenId,
        showDate: showForm.showDate,
        startTime: showForm.startTime,
        endTime: showForm.endTime,
        ticketPrice: Number(showForm.ticketPrice),
        status: 'ACTIVE',
        format: showForm.format
      });

      showToast('success', 'Show Scheduled', 'Show created with conflict-free screen allocation.');
      setIsShowModalOpen(false);
      await onRefreshData();
      await loadData();
    } catch (err: any) {
      setShowFormError(err.message || 'Conflict detected on screen.');
    }
  };

  const availableScreensForTheatre = screens.filter(s => s.theatreId === showForm.theatreId);

  return (
    <div className="container" style={{ marginTop: '2.5rem', paddingBottom: '4rem' }}>
      {/* Admin Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '2rem'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <h1 style={{ fontSize: '1.85rem', color: 'white' }}>System Administrator Hub</h1>
            <span className="badge badge-crimson">Full System Access</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Enterprise configuration, conflict-free scheduling, CRUD managers, and live revenue analytics
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={handleResetData} className="btn btn-secondary btn-sm" title="Restore sample demo data">
            <RefreshCw size={14} />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '0.5rem',
          marginBottom: '2rem',
          overflowX: 'auto'
        }}
      >
        {[
          { id: 'analytics', label: 'Revenue & Analytics', icon: <TrendingUp size={16} /> },
          { id: 'movies', label: `Movies (${movies.length})`, icon: <Film size={16} /> },
          { id: 'theatres', label: `Theatres (${theatres.length})`, icon: <MapPin size={16} /> },
          { id: 'shows', label: `Shows Schedule (${shows.length})`, icon: <Calendar size={16} /> },
          { id: 'users', label: `User Directory (${users.length})`, icon: <Users size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-ghost'}`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: ANALYTICS & REVENUE HUB */}
      {activeTab === 'analytics' && analytics && (
        <div>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                <DollarSign size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Revenue</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fbbf24' }}>
                  ${analytics.totalRevenue.toFixed(2)}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#10b981' }}>+18.4% this month</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
                <Ticket size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Bookings</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399' }}>
                  {analytics.totalBookings}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{analytics.confirmedBookings} Confirmed</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#67e8f9' }}>
                <Film size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Active Catalog</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#67e8f9' }}>
                  {analytics.activeMoviesCount} Movies
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{analytics.totalTheatresCount} Theatres</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon" style={{ background: 'rgba(225, 29, 72, 0.15)', color: '#fb7185' }}>
                <Users size={24} />
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Seat Occupancy</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fb7185' }}>
                  {analytics.seatOccupancyRate}%
                </div>
                <div style={{ fontSize: '0.72rem', color: '#10b981' }}>High demand</div>
              </div>
            </div>
          </div>

          {/* Revenue Breakdown by Movie Bar Graph */}
          <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="#f59e0b" />
              <span>Revenue Distribution by Movie Title</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {analytics.revenueByMovie.map(item => {
                const maxRev = analytics.revenueByMovie[0]?.revenue || 100;
                const pct = Math.max(12, Math.round((item.revenue / (maxRev || 1)) * 100));

                return (
                  <div key={item.title}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                      <strong style={{ color: 'white' }}>{item.title}</strong>
                      <span style={{ color: '#fbbf24', fontWeight: 700 }}>${item.revenue.toFixed(2)} ({item.tickets} tickets)</span>
                    </div>
                    <div style={{ height: '10px', background: '#090e1a', borderRadius: '5px', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: 'linear-gradient(90deg, #f59e0b, #e11d48)',
                          borderRadius: '5px'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MOVIE CATALOG CRUD */}
      {activeTab === 'movies' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: 'white' }}>Movie Catalog Management</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Add, edit synopsis, cast, age ratings and release statuses</p>
            </div>
            <button onClick={handleOpenAddMovie} className="btn btn-primary btn-sm">
              <Plus size={16} />
              <span>Add New Movie</span>
            </button>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Movie</th>
                  <th>Genre & Language</th>
                  <th>Duration</th>
                  <th>Rating</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {movies.map(m => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img src={m.poster} alt="" style={{ width: '36px', height: '50px', borderRadius: '4px', objectFit: 'cover' }} />
                        <div>
                          <strong style={{ color: 'white' }}>{m.title}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{m.director}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{m.genre}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{m.language}</div>
                    </td>
                    <td>{m.duration} mins</td>
                    <td><span className="badge badge-gold">★ {m.rating}</span></td>
                    <td>
                      <span className={`badge ${m.status === 'NOW_SHOWING' ? 'badge-green' : 'badge-cyan'}`}>
                        {m.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button onClick={() => handleOpenEditMovie(m)} className="btn btn-secondary btn-sm" title="Edit Movie">
                          <Edit2 size={13} />
                        </button>
                        <button onClick={() => handleDeleteMovie(m.id)} className="btn btn-secondary btn-sm" style={{ color: '#ef4444' }} title="Delete Movie">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: THEATRES CRUD */}
      {activeTab === 'theatres' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: 'white' }}>Theatres & Screen Layouts</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Manage locations, screen counts, and luxury cinema amenities</p>
            </div>
            <button onClick={handleOpenAddTheatre} className="btn btn-primary btn-sm">
              <Plus size={16} />
              <span>Add Theatre</span>
            </button>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Theatre Name</th>
                  <th>Location & City</th>
                  <th>Screens</th>
                  <th>Amenities</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {theatres.map(t => (
                  <tr key={t.id}>
                    <td><strong style={{ color: 'white' }}>{t.name}</strong></td>
                    <td>
                      <div>{t.address}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{t.city}</div>
                    </td>
                    <td><span className="badge badge-gold">{t.numberOfScreens} Screens</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {t.amenities.slice(0, 3).map((a, i) => (
                          <span key={i} className="badge badge-gray" style={{ fontSize: '0.65rem' }}>{a}</span>
                        ))}
                      </div>
                    </td>
                    <td><span className="badge badge-green">{t.status}</span></td>
                    <td>
                      <button onClick={() => handleOpenEditTheatre(t)} className="btn btn-secondary btn-sm">
                        <Edit2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SHOW SCHEDULER */}
      {activeTab === 'shows' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: 'white' }}>Master Show Scheduler</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Automated schedule conflict verification prevents overlapping bookings on the same screen
              </p>
            </div>
            <button onClick={handleOpenAddShow} className="btn btn-primary btn-sm">
              <Plus size={16} />
              <span>Schedule New Show</span>
            </button>
          </div>

          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Movie</th>
                  <th>Theatre</th>
                  <th>Screen</th>
                  <th>Date</th>
                  <th>Time Interval</th>
                  <th>Format</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {shows.map(s => {
                  const mov = movies.find(m => m.id === s.movieId);
                  const th = theatres.find(t => t.id === s.theatreId);
                  const scr = screens.find(sc => sc.id === s.screenId);

                  return (
                    <tr key={s.id}>
                      <td><strong style={{ color: 'white' }}>{mov?.title}</strong></td>
                      <td>{th?.name}</td>
                      <td>{scr?.name}</td>
                      <td><span style={{ color: '#38bdf8' }}>{s.showDate}</span></td>
                      <td><strong style={{ color: '#fbbf24' }}>{s.startTime} - {s.endTime}</strong></td>
                      <td><span className="badge badge-cyan">{s.format}</span></td>
                      <td>${s.ticketPrice.toFixed(2)}</td>
                      <td><span className="badge badge-green">{s.status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: USERS DIRECTORY */}
      {activeTab === 'users' && (
        <div className="glass-card" style={{ padding: '1.75rem' }}>
          <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '1.5rem' }}>User & Staff Directory</h3>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td><strong style={{ color: 'white' }}>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${u.role === 'ADMIN' ? 'badge-crimson' : u.role === 'STAFF' ? 'badge-gold' : 'badge-cyan'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{u.phone || 'N/A'}</td>
                    <td><span className="badge badge-green">{u.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT MOVIE MODAL */}
      {isMovieModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsMovieModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'white' }}>
                {editingMovie ? 'Edit Movie' : 'Add New Movie to Catalogue'}
              </h3>
            </div>
            <form onSubmit={handleSaveMovie} style={{ padding: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Movie Title *</label>
                <input
                  type="text"
                  required
                  value={movieForm.title}
                  onChange={e => setMovieForm({ ...movieForm, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Synopsis / Description</label>
                <textarea
                  rows={3}
                  value={movieForm.description}
                  onChange={e => setMovieForm({ ...movieForm, description: e.target.value })}
                  className="form-textarea"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Genre</label>
                  <input
                    type="text"
                    value={movieForm.genre}
                    onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Language</label>
                  <input
                    type="text"
                    value={movieForm.language}
                    onChange={e => setMovieForm({ ...movieForm, language: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Duration (min)</label>
                  <input
                    type="number"
                    value={movieForm.duration}
                    onChange={e => setMovieForm({ ...movieForm, duration: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Rating (1-10)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={movieForm.rating}
                    onChange={e => setMovieForm({ ...movieForm, rating: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Age Rating</label>
                  <input
                    type="text"
                    value={movieForm.ageRating}
                    onChange={e => setMovieForm({ ...movieForm, ageRating: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Poster Image URL</label>
                <input
                  type="text"
                  value={movieForm.poster}
                  onChange={e => setMovieForm({ ...movieForm, poster: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsMovieModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Movie
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT THEATRE MODAL */}
      {isTheatreModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsTheatreModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'white' }}>
                {editingTheatre ? 'Edit Theatre' : 'Add New CineWave Theatre'}
              </h3>
            </div>
            <form onSubmit={handleSaveTheatre} style={{ padding: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Theatre Name *</label>
                <input
                  type="text"
                  required
                  value={theatreForm.name}
                  onChange={e => setTheatreForm({ ...theatreForm, name: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <input
                    type="text"
                    value={theatreForm.address}
                    onChange={e => setTheatreForm({ ...theatreForm, address: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    value={theatreForm.city}
                    onChange={e => setTheatreForm({ ...theatreForm, city: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Amenities (comma-separated)</label>
                <input
                  type="text"
                  value={theatreForm.amenities}
                  onChange={e => setTheatreForm({ ...theatreForm, amenities: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsTheatreModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Theatre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SCHEDULE SHOW MODAL (WITH CONFLICT PREVENTION) */}
      {isShowModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsShowModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <h3 style={{ fontSize: '1.2rem', color: 'white' }}>Schedule Show with Overlap Prevention</h3>
            </div>
            <form onSubmit={handleSaveShow} style={{ padding: '1.5rem' }}>
              {showFormError && (
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    padding: '0.85rem',
                    borderRadius: '8px',
                    color: '#fca5a5',
                    fontSize: '0.85rem',
                    marginBottom: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <AlertTriangle size={18} color="#ef4444" />
                  <div>{showFormError}</div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Select Movie</label>
                <select
                  value={showForm.movieId}
                  onChange={e => setShowForm({ ...showForm, movieId: e.target.value })}
                  className="form-select"
                >
                  {movies.map(m => (
                    <option key={m.id} value={m.id}>{m.title}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Select Theatre</label>
                  <select
                    value={showForm.theatreId}
                    onChange={e => {
                      const thId = e.target.value;
                      const thScreens = screens.filter(s => s.theatreId === thId);
                      setShowForm({
                        ...showForm,
                        theatreId: thId,
                        screenId: thScreens[0]?.id || ''
                      });
                    }}
                    className="form-select"
                  >
                    {theatres.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Select Screen</label>
                  <select
                    value={showForm.screenId}
                    onChange={e => setShowForm({ ...showForm, screenId: e.target.value })}
                    className="form-select"
                  >
                    {availableScreensForTheatre.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.format})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    value={showForm.showDate}
                    onChange={e => setShowForm({ ...showForm, showDate: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    value={showForm.startTime}
                    onChange={e => setShowForm({ ...showForm, startTime: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input
                    type="time"
                    value={showForm.endTime}
                    onChange={e => setShowForm({ ...showForm, endTime: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Base Ticket Price ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={showForm.ticketPrice}
                    onChange={e => setShowForm({ ...showForm, ticketPrice: Number(e.target.value) })}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Projection Format</label>
                  <select
                    value={showForm.format}
                    onChange={e => setShowForm({ ...showForm, format: e.target.value as any })}
                    className="form-select"
                  >
                    <option value="IMAX 3D">IMAX 3D</option>
                    <option value="Dolby Atmos">Dolby Atmos</option>
                    <option value="4DX">4DX</option>
                    <option value="3D">3D</option>
                    <option value="2D">2D</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setIsShowModalOpen(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Verify & Schedule Show
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
