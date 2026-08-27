import React, { useState, useEffect, useMemo } from 'react';
import { Booking, Movie, Theatre, Screen, Show } from '../types/index.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import { DigitalTicketModal } from '../components/DigitalTicketModal.js';
import {
  Ticket,
  Search,
  Filter,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock3,
  Download,
  Printer,
  History,
  AlertTriangle,
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface Props {
  movies: Movie[];
  theatres: Theatre[];
  screens: Screen[];
  shows: Show[];
  onNavigateHome: () => void;
}

export const MyBookingsPage: React.FC<Props> = ({
  movies,
  theatres,
  screens,
  shows,
  onNavigateHome
}) => {
  const { currentUser, currentRole } = useAuth();
  const { showToast, refreshNotifications } = useNotifications();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Selected Booking for Ticket Modal
  const [selectedBookingForPass, setSelectedBookingForPass] = useState<Booking | null>(null);

  // Selected Booking for Case Audit Trail Modal
  const [selectedBookingForAudit, setSelectedBookingForAudit] = useState<Booking | null>(null);

  // Cancellation Modal
  const [bookingToCancel, setBookingToCancel] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Customer schedule conflict');
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      if (currentRole === 'ADMIN' || currentRole === 'STAFF') {
        const data = await api.getBookings();
        setBookings(data);
      } else if (currentUser) {
        const data = await api.getBookingsByCustomer(currentUser.id);
        setBookings(data);
      }
    } catch (err: any) {
      console.warn('Failed to load bookings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [currentUser, currentRole]);

  const handleCancelBooking = async () => {
    if (!bookingToCancel) return;
    setIsCancelling(true);
    try {
      await api.updateBookingStatus(
        bookingToCancel.id,
        'CANCELLED',
        currentUser?.name || 'Customer',
        cancelReason
      );
      showToast('success', 'Booking Cancelled', `Booking ${bookingToCancel.bookingReference} has been cancelled and seats released.`);
      setBookingToCancel(null);
      await fetchBookings();
      await refreshNotifications();
    } catch (err: any) {
      showToast('error', 'Cancellation Failed', err.message || 'Could not cancel booking.');
    } finally {
      setIsCancelling(false);
    }
  };

  const filteredBookings = useMemo(() => {
    return bookings
      .filter(b => {
        const movie = movies.find(m => m.id === b.movieId);
        const matchSearch =
          b.bookingReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (movie && movie.title.toLowerCase().includes(searchQuery.toLowerCase())) ||
          b.customerDetails.name.toLowerCase().includes(searchQuery.toLowerCase());

        const matchStatus =
          statusFilter === 'ALL' || b.bookingStatus.toUpperCase() === statusFilter.toUpperCase();

        return matchSearch && matchStatus;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, searchQuery, statusFilter, movies]);

  const getMovieForBooking = (b: Booking) => movies.find(m => m.id === b.movieId);
  const getTheatreForBooking = (b: Booking) => theatres.find(t => t.id === b.theatreId);
  const getScreenForBooking = (b: Booking) => screens.find(s => s.id === b.screenId);
  const getShowForBooking = (b: Booking) => shows.find(s => s.id === b.showId);

  return (
    <div className="container" style={{ marginTop: '2.5rem', paddingBottom: '4rem' }}>
      {/* Page Header */}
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
          <h1 style={{ fontSize: '1.85rem', display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'white' }}>
            <Ticket size={28} color="#f59e0b" />
            <span>My Bookings & Pass Wallet</span>
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Manage your confirmed cinema tickets, track Pega case lifecycles, and download digital passes
          </p>
        </div>

        <button onClick={onNavigateHome} className="btn btn-primary btn-sm">
          <span>Book More Tickets</span>
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 280px' }}>
          <Search
            size={18}
            color="#94a3b8"
            style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Search by reference (e.g. CW-2026-...) or movie title"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '2.75rem' }}
          />
        </div>

        {/* Status Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
          {['ALL', 'CONFIRMED', 'REQUESTED', 'CANCELLED'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-secondary'}`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Clock size={32} color="#f59e0b" style={{ margin: '0 auto 1rem' }} />
          <div>Loading your booking records...</div>
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="glass-card" style={{ padding: '3.5rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <Ticket size={48} color="#475569" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.3rem', color: 'white' }}>No Bookings Found</h3>
          <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', maxWidth: '400px', margin: '0.5rem auto 1.5rem' }}>
            {statusFilter !== 'ALL'
              ? `No bookings with status "${statusFilter}". Try changing your status filter.`
              : 'You have not booked any movie tickets yet. Browse our movies and book your first experience!'}
          </p>
          <button onClick={onNavigateHome} className="btn btn-primary">
            <span>Browse Now Showing Movies</span>
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {filteredBookings.map(b => {
            const movie = getMovieForBooking(b);
            const theatre = getTheatreForBooking(b);
            const screen = getScreenForBooking(b);
            const show = getShowForBooking(b);

            const isCancelled = b.bookingStatus === 'CANCELLED' || b.bookingStatus === 'REJECTED';

            return (
              <div
                key={b.id}
                className="glass-card"
                style={{
                  padding: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '1.5rem',
                  borderLeft: `4px solid ${isCancelled ? '#ef4444' : '#10b981'}`
                }}
              >
                {/* Left: Poster & Details */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: '1 1 400px' }}>
                  {movie?.poster && (
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      style={{
                        width: '72px',
                        height: '100px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        flexShrink: 0
                      }}
                    />
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-gold" style={{ fontSize: '0.75rem' }}>
                        {b.bookingReference}
                      </span>
                      <span className={`badge status-${b.bookingStatus.toLowerCase()}`}>
                        {b.bookingStatus}
                      </span>
                      <span className="badge badge-cyan">{show?.format || 'IMAX 3D'}</span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', color: 'white' }}>
                      {movie?.title || 'Movie'}
                    </h3>

                    <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={13} color="#e11d48" />
                        <span>{theatre?.name} ({screen?.name})</span>
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={13} color="#38bdf8" />
                        <span>{b.bookingDate}</span>
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Clock size={13} color="#fbbf24" />
                        <span>{show?.startTime || '10:00 AM'}</span>
                      </span>
                    </div>

                    <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                      Seats: <strong style={{ color: '#10b981' }}>{b.selectedSeats.map(s => s.seatNumber).join(', ')}</strong> ({b.numberOfTickets} tickets)
                    </div>
                  </div>
                </div>

                {/* Right: Amount & Actions */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: '0.75rem',
                    minWidth: '220px'
                  }}
                >
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Amount Paid</span>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fbbf24' }}>
                      ${b.totalAmount.toFixed(2)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => setSelectedBookingForPass(b)}
                      className="btn btn-primary btn-sm"
                    >
                      <Ticket size={14} />
                      <span>Digital Pass</span>
                    </button>

                    <button
                      onClick={() => setSelectedBookingForAudit(b)}
                      className="btn btn-secondary btn-sm"
                      title="View Pega Case Audit Trail"
                    >
                      <History size={14} />
                      <span>Audit Trail</span>
                    </button>

                    {!isCancelled && (
                      <button
                        onClick={() => setBookingToCancel(b)}
                        className="btn btn-secondary btn-sm"
                        style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                        title="Cancel this booking & release seats"
                      >
                        <XCircle size={14} />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DIGITAL TICKET MODAL */}
      {selectedBookingForPass && (
        <DigitalTicketModal
          isOpen={!!selectedBookingForPass}
          booking={selectedBookingForPass}
          movie={getMovieForBooking(selectedBookingForPass)}
          theatre={getTheatreForBooking(selectedBookingForPass)}
          screen={getScreenForBooking(selectedBookingForPass)}
          show={getShowForBooking(selectedBookingForPass)}
          onClose={() => setSelectedBookingForPass(null)}
        />
      )}

      {/* CASE AUDIT TRAIL MODAL (Pega requirement) */}
      {selectedBookingForAudit && (
        <div className="modal-backdrop" onClick={() => setSelectedBookingForAudit(null)}>
          <div className="modal-content" style={{ maxWidth: '600px' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History size={20} color="#f59e0b" />
                <h3 style={{ fontSize: '1.2rem', color: 'white' }}>
                  Pega Case Audit Trail: {selectedBookingForAudit.bookingReference}
                </h3>
              </div>
              <span className={`badge status-${selectedBookingForAudit.bookingStatus.toLowerCase()}`}>
                {selectedBookingForAudit.bookingStatus}
              </span>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                Chronological stage execution, timestamps, actors, and SLA transitions:
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'relative' }}>
                {selectedBookingForAudit.auditLog.map((log, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.85rem',
                      background: '#090e1a',
                      padding: '0.85rem 1rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.05)'
                    }}
                  >
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'rgba(245, 158, 11, 0.15)',
                        color: '#fbbf24',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        flexShrink: 0
                      }}
                    >
                      {idx + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8' }}>{log.stage}</span>
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{log.timestamp}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-main)' }}>{log.action}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '0.25rem' }}>
                        Performed by: <strong>{log.performedBy}</strong>
                        {log.notes && <span> • Notes: {log.notes}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'flex-end', background: 'var(--bg-card)' }}>
              <button onClick={() => setSelectedBookingForAudit(null)} className="btn btn-primary btn-sm">
                Close Audit Log
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CANCELLATION CONFIRMATION MODAL */}
      {bookingToCancel && (
        <div className="modal-backdrop" onClick={() => setBookingToCancel(null)}>
          <div className="modal-content" style={{ maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertTriangle size={22} color="#ef4444" />
                <h3 style={{ fontSize: '1.2rem', color: 'white' }}>Cancel Booking Request</h3>
              </div>
            </div>

            <div style={{ padding: '1.5rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
              <p style={{ marginBottom: '1rem' }}>
                Are you sure you want to cancel booking <strong>{bookingToCancel.bookingReference}</strong>?
              </p>
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  padding: '0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  color: '#fca5a5',
                  marginBottom: '1.25rem'
                }}
              >
                • Booked seats ({bookingToCancel.selectedSeats.map(s => s.seatNumber).join(', ')}) will be released to AVAILABLE immediately.
                <br />
                • Total amount of ${bookingToCancel.totalAmount.toFixed(2)} will be marked REFUNDED.
              </div>

              <div className="form-group">
                <label className="form-label">Cancellation Reason</label>
                <select
                  value={cancelReason}
                  onChange={e => setCancelReason(e.target.value)}
                  className="form-select"
                >
                  <option value="Customer schedule conflict">Customer schedule conflict</option>
                  <option value="Booked wrong seats / showtime">Booked wrong seats / showtime</option>
                  <option value="Emergency cancellation">Emergency cancellation</option>
                  <option value="Other">Other reason</option>
                </select>
              </div>
            </div>

            <div
              style={{
                padding: '1rem 1.5rem',
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-card)',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.75rem'
              }}
            >
              <button
                type="button"
                onClick={() => setBookingToCancel(null)}
                className="btn btn-secondary"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={isCancelling}
                className="btn btn-crimson"
              >
                {isCancelling ? 'Releasing Seats...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
