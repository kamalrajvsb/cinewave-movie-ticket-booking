import React, { useState, useEffect, useMemo } from 'react';
import { Booking, Movie, Theatre, Screen, Show, Seat, AnalyticsSummary, BookingStatus } from '../types/index.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import { DigitalTicketModal } from '../components/DigitalTicketModal.js';
import {
  LayoutDashboard,
  CheckCircle2,
  XCircle,
  Clock,
  Ticket,
  Search,
  Filter,
  Eye,
  AlertCircle,
  RefreshCw,
  Film,
  Calendar,
  Layers,
  History,
  TrendingUp,
  Users
} from 'lucide-react';

interface Props {
  movies: Movie[];
  theatres: Theatre[];
  screens: Screen[];
  shows: Show[];
  onRefreshData: () => Promise<void>;
}

export const StaffDashboardPage: React.FC<Props> = ({
  movies,
  theatres,
  screens,
  shows,
  onRefreshData
}) => {
  const { currentUser } = useAuth();
  const { showToast, refreshNotifications } = useNotifications();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [theatreFilter, setTheatreFilter] = useState<string>('ALL');

  // Selected for ticket preview
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);
  const [inspectAuditBooking, setInspectAuditBooking] = useState<Booking | null>(null);

  // Seat Inspector tab
  const [selectedInspectorShowId, setSelectedInspectorShowId] = useState<string>(shows[0]?.id || '');
  const [inspectorSeats, setInspectorSeats] = useState<Seat[]>([]);
  const [isLoadingSeats, setIsLoadingSeats] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [allBookings, analyticsData] = await Promise.all([
        api.getBookings(),
        api.getAnalytics()
      ]);
      setBookings(allBookings);
      setAnalytics(analyticsData);
    } catch (err: any) {
      console.warn('Error loading staff dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Fetch seats when inspector show changes
  useEffect(() => {
    if (selectedInspectorShowId) {
      setIsLoadingSeats(true);
      api.getSeatsForShow(selectedInspectorShowId)
        .then(seats => setInspectorSeats(seats))
        .catch(err => console.warn('Error fetching inspector seats:', err))
        .finally(() => setIsLoadingSeats(false));
    }
  }, [selectedInspectorShowId]);

  const handleUpdateStatus = async (bookingId: string, newStatus: BookingStatus, notes?: string) => {
    try {
      await api.updateBookingStatus(
        bookingId,
        newStatus,
        currentUser?.name || 'Staff Manager',
        notes || `Action executed from Staff Operations Desk`
      );
      showToast('success', 'Status Updated', `Booking status changed to ${newStatus}`);
      await loadData();
      await onRefreshData();
      await refreshNotifications();
    } catch (err: any) {
      showToast('error', 'Update Failed', err.message || 'Could not update status');
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings.filter(b => {
      const movie = movies.find(m => m.id === b.movieId);
      const matchSearch =
        b.bookingReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (movie && movie.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
        b.customerDetails.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.customerDetails.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus = statusFilter === 'ALL' || b.bookingStatus === statusFilter;
      const matchTheatre = theatreFilter === 'ALL' || b.theatreId === theatreFilter;

      return matchSearch && matchStatus && matchTheatre;
    });
  }, [bookings, searchQuery, statusFilter, theatreFilter, movies]);

  const inspectorShow = shows.find(s => s.id === selectedInspectorShowId);
  const inspectorMovie = movies.find(m => m.id === inspectorShow?.movieId);
  const inspectorTheatre = theatres.find(t => t.id === inspectorShow?.theatreId);
  const inspectorScreen = screens.find(s => s.id === inspectorShow?.screenId);

  return (
    <div className="container" style={{ marginTop: '2.5rem', paddingBottom: '4rem' }}>
      {/* Dashboard Title & Actions */}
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
            <h1 style={{ fontSize: '1.85rem', color: 'white' }}>Staff Operations Desk</h1>
            <span className="badge badge-gold">Staff Portal</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Process customer booking cases, inspect live seat occupancies, and manage theatre show flow
          </p>
        </div>

        <button onClick={loadData} className="btn btn-secondary btn-sm">
          <RefreshCw size={14} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
            <Ticket size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Bookings</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'white' }}>
              {analytics?.totalBookings || bookings.length}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#10b981' }}>Active Case Records</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
            <CheckCircle2 size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Confirmed Bookings</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#34d399' }}>
              {analytics?.confirmedBookings || 0}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Locked & Paid</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
            <XCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Cancelled / Released</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f87171' }}>
              {analytics?.cancelledBookings || 0}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Seats restored</div>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#67e8f9' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Today's Shows</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#67e8f9' }}>
              {shows.filter(s => s.status === 'ACTIVE').length}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Across 4 Theatres</div>
          </div>
        </div>
      </div>

      {/* Booking Management Section */}
      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '3rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            paddingBottom: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={20} color="#f59e0b" />
            <h2 style={{ fontSize: '1.35rem', color: 'white' }}>Live Case Management & Bookings</h2>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Search reference, customer, movie..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ width: '220px', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
            />

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
            >
              <option value="ALL">All Statuses</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="REQUESTED">REQUESTED</option>
              <option value="CANCELLED">CANCELLED</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>

            <select
              value={theatreFilter}
              onChange={e => setTheatreFilter(e.target.value)}
              className="form-select"
              style={{ width: 'auto', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
            >
              <option value="ALL">All Theatres</option>
              {theatres.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Booking Ref</th>
                <th>Customer</th>
                <th>Movie</th>
                <th>Theatre / Screen</th>
                <th>Seats</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                    No bookings found matching the current filters.
                  </td>
                </tr>
              ) : (
                filteredBookings.map(b => {
                  const movie = movies.find(m => m.id === b.movieId);
                  const theatre = theatres.find(t => t.id === b.theatreId);
                  const screen = screens.find(s => s.id === b.screenId);
                  const isCancelled = b.bookingStatus === 'CANCELLED' || b.bookingStatus === 'REJECTED';
                  const isPending = b.bookingStatus === 'REQUESTED' || b.bookingStatus === 'AWAITING_CONFIRMATION';

                  return (
                    <tr key={b.id}>
                      <td>
                        <strong style={{ color: '#fbbf24' }}>{b.bookingReference}</strong>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                          {new Date(b.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: 'white' }}>{b.customerDetails.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.customerDetails.email}</div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: 'white' }}>{movie?.title || 'Movie'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{b.bookingDate}</div>
                      </td>

                      <td>
                        <div>{theatre?.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{screen?.name}</div>
                      </td>

                      <td>
                        <div style={{ color: '#10b981', fontWeight: 700 }}>
                          {b.selectedSeats.map(s => s.seatNumber).join(', ')}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                          {b.numberOfTickets} seat(s)
                        </div>
                      </td>

                      <td>
                        <strong style={{ color: '#fbbf24' }}>${b.totalAmount.toFixed(2)}</strong>
                      </td>

                      <td>
                        <span className={`badge status-${b.bookingStatus.toLowerCase()}`}>
                          {b.bookingStatus}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            onClick={() => setInspectBooking(b)}
                            className="btn btn-secondary btn-sm"
                            title="View Ticket Pass"
                          >
                            <Eye size={13} />
                          </button>

                          <button
                            onClick={() => setInspectAuditBooking(b)}
                            className="btn btn-secondary btn-sm"
                            title="View Pega Case Audit Trail"
                          >
                            <History size={13} />
                          </button>

                          {isPending && (
                            <button
                              onClick={() => handleUpdateStatus(b.id, 'CONFIRMED', 'Approved by Staff Manager')}
                              className="btn btn-primary btn-sm"
                              title="Confirm Booking"
                            >
                              <CheckCircle2 size={13} />
                            </button>
                          )}

                          {!isCancelled && (
                            <button
                              onClick={() => handleUpdateStatus(b.id, 'CANCELLED', 'Cancelled by Staff Desk')}
                              className="btn btn-secondary btn-sm"
                              style={{ color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                              title="Cancel & Release Seats"
                            >
                              <XCircle size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Show Seat Inspector */}
      <div className="glass-card" style={{ padding: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={20} color="#38bdf8" />
              <h2 style={{ fontSize: '1.35rem', color: 'white' }}>Live Show Seat Availability Inspector</h2>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Select any scheduled showtime to inspect real-time occupied vs available seats
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Select Show:</span>
            <select
              value={selectedInspectorShowId}
              onChange={e => setSelectedInspectorShowId(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '280px' }}
            >
              {shows.filter(s => s.status === 'ACTIVE').map(s => {
                const mov = movies.find(m => m.id === s.movieId);
                const th = theatres.find(t => t.id === s.theatreId);
                return (
                  <option key={s.id} value={s.id}>
                    {mov?.title} @ {th?.name} ({s.startTime} - {s.showDate})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {inspectorShow && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.5rem', background: '#090e1a', padding: '1rem', borderRadius: '8px' }}>
              <img src={inspectorMovie?.poster} alt="" style={{ width: '45px', height: '65px', borderRadius: '4px', objectFit: 'cover' }} />
              <div>
                <h4 style={{ fontSize: '1.1rem', color: 'white' }}>{inspectorMovie?.title}</h4>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {inspectorTheatre?.name} • {inspectorScreen?.name} • {inspectorShow.showDate} ({inspectorShow.startTime})
                </div>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <span className="badge badge-green">{inspectorShow.availableSeats} Seats Available</span>
              </div>
            </div>

            {/* Inspector Seat Hall */}
            <div className="cinema-hall" style={{ maxWidth: '700px', margin: '0 auto' }}>
              <div className="screen-visual">
                <div className="screen-curve" />
                <div className="screen-text">FRONT SCREEN</div>
              </div>

              {isLoadingSeats ? (
                <div>Loading live seat layout...</div>
              ) : (
                <div className="seat-matrix">
                  {inspectorScreen?.seatLayout.rows.map(rowLetter => {
                    const rowSeats = inspectorSeats.filter(s => s.row === rowLetter);
                    return (
                      <div key={rowLetter} className="seat-row">
                        <span className="row-label">{rowLetter}</span>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {rowSeats.map(seat => {
                            const isBooked = seat.status === 'BOOKED';
                            return (
                              <div
                                key={seat.seatNumber}
                                className={`seat-unit ${isBooked ? 'seat-booked' : 'seat-available-regular'}`}
                                style={{
                                  background: isBooked ? '#e11d48' : '#10b981',
                                  color: isBooked ? 'white' : '#070a11',
                                  cursor: 'default'
                                }}
                                title={`${seat.seatNumber} - ${isBooked ? 'OCCUPIED (BOOKED)' : 'AVAILABLE'}`}
                              >
                                {seat.seatNumber.slice(1)}
                              </div>
                            );
                          })}
                        </div>
                        <span className="row-label">{rowLetter}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#10b981' }} />
                  <span>Available Seat</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: '#e11d48' }} />
                  <span>Occupied / Booked Seat</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Ticket Modal */}
      {inspectBooking && (
        <DigitalTicketModal
          isOpen={!!inspectBooking}
          booking={inspectBooking}
          movie={movies.find(m => m.id === inspectBooking.movieId)}
          theatre={theatres.find(t => t.id === inspectBooking.theatreId)}
          screen={screens.find(s => s.id === inspectBooking.screenId)}
          show={shows.find(s => s.id === inspectBooking.showId)}
          onClose={() => setInspectBooking(null)}
        />
      )}

      {/* Case Audit Modal */}
      {inspectAuditBooking && (
        <div className="modal-backdrop" onClick={() => setInspectAuditBooking(null)}>
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History size={20} color="#f59e0b" />
                <h3 style={{ fontSize: '1.2rem', color: 'white' }}>
                  Pega Case Lifecycle Audit: {inspectAuditBooking.bookingReference}
                </h3>
              </div>
              <span className={`badge status-${inspectAuditBooking.bookingStatus.toLowerCase()}`}>
                {inspectAuditBooking.bookingStatus}
              </span>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {inspectAuditBooking.auditLog.map((log, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#090e1a',
                      padding: '0.85rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.05)',
                      fontSize: '0.825rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
                      <strong style={{ color: '#38bdf8' }}>{log.stage}</strong>
                      <span style={{ color: 'var(--text-dim)' }}>{log.timestamp}</span>
                    </div>
                    <div style={{ color: 'var(--text-main)' }}>{log.action}</div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '0.72rem', marginTop: '0.25rem' }}>
                      Actor: <strong>{log.performedBy}</strong> {log.notes && `• ${log.notes}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-card)', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setInspectAuditBooking(null)} className="btn btn-primary btn-sm">
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
