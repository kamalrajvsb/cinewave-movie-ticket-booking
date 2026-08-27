import React from 'react';
import { X, Printer, Download, Film, MapPin, Calendar, Clock, User, CheckCircle2, QrCode } from 'lucide-react';
import { Booking, Movie, Theatre, Screen, Show } from '../types/index.js';

interface Props {
  isOpen: boolean;
  booking: Booking | null;
  movie?: Movie;
  theatre?: Theatre;
  screen?: Screen;
  show?: Show;
  onClose: () => void;
}

export const DigitalTicketModal: React.FC<Props> = ({
  isOpen,
  booking,
  movie,
  theatre,
  screen,
  show,
  onClose
}) => {
  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Create a plain text / json receipt download for convenience
    const content = `CINEWAVE ENTERTAINMENT - OFFICIAL MOVIE PASS
===============================================
Booking Reference: ${booking.bookingReference}
Status: ${booking.bookingStatus}
Payment: ${booking.paymentStatus}
-----------------------------------------------
Movie: ${movie?.title || 'Movie'}
Language: ${movie?.language || 'English'} (${movie?.ageRating || 'PG-13'})
Theatre: ${theatre?.name || 'CineWave Theatre'}
Location: ${theatre?.address || ''}, ${theatre?.city || ''}
Screen: ${screen?.name || 'Screen 1'} (${show?.format || '2D'})
Date: ${booking.bookingDate}
Time: ${show?.startTime || '10:00 AM'}
-----------------------------------------------
Seats: ${booking.selectedSeats.map(s => `${s.seatNumber} (${s.seatType})`).join(', ')}
Total Tickets: ${booking.numberOfTickets}
Total Amount: $${booking.totalAmount.toFixed(2)}
-----------------------------------------------
Customer Name: ${booking.customerDetails.name}
Customer Email: ${booking.customerDetails.email}
Customer Phone: ${booking.customerDetails.phone}
===============================================
Enjoy your show at CineWave Entertainment!`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CineWave-Ticket-${booking.bookingReference}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '580px', background: 'transparent', border: 'none', boxShadow: 'none' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Ticket Container */}
        <div className="digital-ticket printable-ticket">
          {/* Notches */}
          <div className="ticket-notch-left" />
          <div className="ticket-notch-right" />

          {/* Gold Header */}
          <div className="ticket-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Film size={20} />
              <span style={{ fontWeight: 800, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>
                CINEWAVE ENTERTAINMENT
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700 }}>
              <CheckCircle2 size={16} />
              <span>OFFICIAL PASS</span>
            </div>
          </div>

          {/* Ticket Body */}
          <div style={{ padding: '1.5rem 1.75rem' }}>
            {/* Reference and Status */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Booking Reference
                </span>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fbbf24', letterSpacing: '0.05em' }}>
                  {booking.bookingReference}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`badge status-${booking.bookingStatus.toLowerCase()}`}>
                  {booking.bookingStatus}
                </span>
                <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 700, marginTop: '0.2rem' }}>
                  ✓ {booking.paymentStatus}
                </div>
              </div>
            </div>

            {/* Movie Info Grid */}
            <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.25rem' }}>
              {movie?.poster && (
                <img
                  src={movie.poster}
                  alt={movie.title}
                  style={{
                    width: '90px',
                    height: '130px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    border: '1px solid var(--border-subtle)'
                  }}
                />
              )}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', color: 'white', marginBottom: '0.25rem' }}>
                    {movie?.title || 'Movie Title'}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-gold">{movie?.ageRating || 'PG-13'}</span>
                    <span className="badge badge-cyan">{show?.format || 'IMAX 3D'}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{movie?.language || 'English'}</span>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={14} color="#f59e0b" />
                    <span style={{ color: 'white', fontWeight: 600 }}>{theatre?.name || 'CineWave Central'}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginLeft: '1.25rem' }}>
                    {screen?.name || 'Screen 1'} • {theatre?.address}
                  </div>
                </div>
              </div>
            </div>

            {/* Date, Time, Seats Strip */}
            <div
              style={{
                background: '#0d1322',
                borderRadius: '10px',
                padding: '1rem',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.75rem',
                textAlign: 'center',
                border: '1px solid rgba(255,255,255,0.06)'
              }}
            >
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'block', textTransform: 'uppercase' }}>
                  Date
                </span>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', marginTop: '0.2rem' }}>
                  <Calendar size={14} color="#38bdf8" />
                  {booking.bookingDate}
                </span>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'block', textTransform: 'uppercase' }}>
                  Time
                </span>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', marginTop: '0.2rem' }}>
                  <Clock size={14} color="#fbbf24" />
                  {show?.startTime || '10:00 AM'}
                </span>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'block', textTransform: 'uppercase' }}>
                  Seats ({booking.numberOfTickets})
                </span>
                <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#10b981', display: 'block', marginTop: '0.2rem' }}>
                  {booking.selectedSeats.map(s => s.seatNumber).join(', ')}
                </span>
              </div>
            </div>

            {/* Dashed Divider */}
            <div className="ticket-divider" />

            {/* Customer & Payment Breakdown */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <User size={13} />
                  <span>{booking.customerDetails.name}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  {booking.customerDetails.email} • {booking.customerDetails.phone}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Total Paid</span>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fbbf24' }}>
                  ${booking.totalAmount.toFixed(2)}
                </div>
              </div>
            </div>

            {/* Simulated QR Code / Barcode Strip */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '8px',
                padding: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                color: '#070a11'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <QrCode size={40} color="#000000" />
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.05em' }}>
                    SCAN AT GATE ENTRANCE
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#64748b' }}>
                    Security Token: CW-{booking.id.toUpperCase()}
                  </div>
                </div>
              </div>
              <div
                style={{
                  fontFamily: 'monospace',
                  fontSize: '0.9rem',
                  fontWeight: 800,
                  letterSpacing: '2px',
                  background: '#f1f5f9',
                  padding: '0.3rem 0.6rem',
                  borderRadius: '4px'
                }}
              >
                |||| || | |||| ||
              </div>
            </div>
          </div>

          {/* Action Buttons Footer */}
          <div
            style={{
              padding: '1rem 1.5rem',
              background: '#090e1a',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem'
            }}
          >
            <button onClick={onClose} className="btn btn-secondary btn-sm">
              Close Pass
            </button>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={handleDownload} className="btn btn-secondary btn-sm">
                <Download size={14} />
                <span>Download Pass</span>
              </button>
              <button onClick={handlePrint} className="btn btn-primary btn-sm">
                <Printer size={14} />
                <span>Print Ticket</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
