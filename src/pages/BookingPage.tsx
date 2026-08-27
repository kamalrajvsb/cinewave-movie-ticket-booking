import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Movie, Theatre, Screen, Show, Seat, SeatType, Booking } from '../types/index.js';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';
import { PegaCaseTracker } from '../components/PegaCaseTracker.js';
import { DigitalTicketModal } from '../components/DigitalTicketModal.js';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Clock,
  Calendar,
  MapPin,
  Film,
  User,
  Mail,
  Phone,
  Ticket,
  ShieldCheck,
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  Info
} from 'lucide-react';

interface Props {
  movie: Movie;
  theatre: Theatre;
  screen: Screen;
  show: Show;
  onBack: () => void;
  onViewMyBookings: () => void;
  onNavigateHome: () => void;
}

export const BookingPage: React.FC<Props> = ({
  movie,
  theatre,
  screen,
  show,
  onBack,
  onViewMyBookings,
  onNavigateHome
}) => {
  const { currentUser } = useAuth();
  const { showToast, refreshNotifications } = useNotifications();

  // Booking Flow Steps:
  // 1: Seat Selection & Dynamic Price
  // 2: Customer Details & Form Validation
  // 3: Review & Summary
  // 4: Confirmation Screen
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeatNumbers, setSelectedSeatNumbers] = useState<string[]>([]);
  const [isLoadingSeats, setIsLoadingSeats] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Customer Form
  const [customerName, setCustomerName] = useState(currentUser?.name || 'John Doe');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || 'customer@cinewave.com');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone || '+1 (555) 234-5678');
  const [formErrors, setFormErrors] = useState<{ name?: string; email?: string; phone?: string; seats?: string }>({});

  // Confirmation Gate Modal
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  // Completed Booking Result
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [showDigitalPassModal, setShowDigitalPassModal] = useState<boolean>(false);

  // Fetch live seats for this show
  const loadSeats = async () => {
    setIsLoadingSeats(true);
    setBookingError(null);
    try {
      const seatsData = await api.getSeatsForShow(show.id);
      setSeats(seatsData);
    } catch (err: any) {
      setBookingError('Failed to load seat availability. Please try again.');
      showToast('error', 'Seat Error', 'Could not load real-time seat matrix.');
    } finally {
      setIsLoadingSeats(false);
    }
  };

  useEffect(() => {
    loadSeats();
  }, [show.id]);

  // Handle seat click
  const handleToggleSeat = (seat: Seat) => {
    if (seat.status === 'BOOKED') return;

    if (selectedSeatNumbers.includes(seat.seatNumber)) {
      setSelectedSeatNumbers(prev => prev.filter(s => s !== seat.seatNumber));
    } else {
      // Allow selecting up to 8 seats
      if (selectedSeatNumbers.length >= 8) {
        showToast('warning', 'Limit Reached', 'You can select a maximum of 8 seats per booking.');
        return;
      }
      setSelectedSeatNumbers(prev => [...prev, seat.seatNumber]);
    }
    setFormErrors(prev => ({ ...prev, seats: undefined }));
  };

  // Calculate detailed pricing
  const selectedSeatObjects = useMemo(() => {
    return selectedSeatNumbers
      .map(num => seats.find(s => s.seatNumber === num))
      .filter(Boolean) as Seat[];
  }, [selectedSeatNumbers, seats]);

  const pricingBreakdown = useMemo(() => {
    const subtotal = selectedSeatObjects.reduce((acc, s) => acc + s.price, 0);
    const convenienceFee = selectedSeatObjects.length > 0 ? Number((selectedSeatObjects.length * 1.5).toFixed(2)) : 0;
    const taxes = Number((subtotal * 0.08).toFixed(2)); // 8% GST/Tax
    const grandTotal = Number((subtotal + convenienceFee + taxes).toFixed(2));

    return {
      subtotal,
      convenienceFee,
      taxes,
      grandTotal
    };
  }, [selectedSeatObjects]);

  // Validation
  const validateCustomerForm = (): boolean => {
    const errors: { name?: string; email?: string; phone?: string; seats?: string } = {};

    if (!customerName.trim()) {
      errors.name = 'Full name is required.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!customerEmail.trim() || !emailRegex.test(customerEmail)) {
      errors.email = 'Please provide a valid email address.';
    }

    const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    if (!customerPhone.trim() || customerPhone.length < 7) {
      errors.phone = 'Please enter a valid phone number.';
    }

    if (selectedSeatObjects.length === 0) {
      errors.seats = 'No seats selected. A booking must contain at least one seat.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Progress to Review
  const handleProceedToReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateCustomerForm()) {
      setCurrentStep(3);
    }
  };

  // Submit Final Booking (Executes atomic booking & triggers confirmation gate)
  const handleFinalizeBooking = async () => {
    setShowConfirmModal(false);
    setIsSubmitting(true);
    setBookingError(null);

    try {
      const selectedSeatsPayload = selectedSeatObjects.map(s => ({
        seatNumber: s.seatNumber,
        row: s.row,
        seatType: s.seatType,
        price: s.price
      }));

      const newBooking = await api.createBooking({
        customerId: currentUser?.id || 'usr-customer-1',
        movieId: movie.id,
        theatreId: theatre.id,
        screenId: screen.id,
        showId: show.id,
        selectedSeats: selectedSeatsPayload,
        customerDetails: {
          name: customerName,
          email: customerEmail,
          phone: customerPhone
        },
        customerConfirmation: true
      });

      setConfirmedBooking(newBooking);
      setCurrentStep(4);

      // Trigger celebration confetti
      try {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#e11d48', '#10b981', '#38bdf8']
        });
      } catch (e) {
        // ignore if not supported
      }

      showToast('success', 'Booking Confirmed!', `Reference ${newBooking.bookingReference} generated successfully.`);
      await refreshNotifications();
    } catch (err: any) {
      setBookingError(err.message || 'Unable to complete booking. Selected seat may have been booked by someone else.');
      showToast('error', 'Booking Failed', err.message || 'Could not complete booking.');
      // Refresh seat layout to show updated locks
      await loadSeats();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Compute Pega Stepper Index based on current sub-step
  const pegaStageIndex = useMemo(() => {
    if (currentStep === 1) return 3; // Seat Availability Check
    if (currentStep === 2) return 4; // Booking Details
    if (currentStep === 3) return 5; // Customer Confirmation
    if (currentStep === 4) return 7; // Booking Confirmed & Dispatched
    return 1;
  }, [currentStep]);

  return (
    <div className="container" style={{ marginTop: '2rem', paddingBottom: '4rem' }}>
      {/* Back Button */}
      <button onClick={onBack} className="btn btn-secondary btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} />
        <span>Back to Movie Details</span>
      </button>

      {/* Pega Case Lifecycle Stepper */}
      <PegaCaseTracker
        currentStageIndex={pegaStageIndex}
        status={confirmedBooking ? confirmedBooking.bookingStatus : 'REQUESTED'}
        caseId={confirmedBooking?.bookingReference}
        showAuditSummary={true}
      />

      {/* Booking Header Banner */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.75rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          background: 'linear-gradient(135deg, #161e31, #0f1624)',
          borderLeft: '4px solid #f59e0b'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <img
            src={movie.poster}
            alt={movie.title}
            style={{ width: '56px', height: '80px', borderRadius: '6px', objectFit: 'cover' }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', color: 'white' }}>{movie.title}</h2>
              <span className="badge badge-gold">{movie.ageRating}</span>
              <span className="badge badge-cyan">{show.format}</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <MapPin size={14} color="#e11d48" />
                <strong style={{ color: 'white' }}>{theatre.name}</strong> ({screen.name})
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Calendar size={14} color="#38bdf8" />
                {show.showDate}
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Clock size={14} color="#fbbf24" />
                {show.startTime}
              </span>
            </div>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Base Ticket Price
          </span>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fbbf24' }}>
            ${show.ticketPrice.toFixed(2)}
          </div>
        </div>
      </div>

      {bookingError && (
        <div
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            color: '#fca5a5',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.5rem'
          }}
        >
          <AlertCircle size={20} color="#ef4444" />
          <div>{bookingError}</div>
        </div>
      )}

      {/* STEP 1: INTERACTIVE CINEMA SEAT MAP */}
      {currentStep === 1 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'flex-start' }}>
          {/* Cinema Hall Visual Matrix */}
          <div className="cinema-hall">
            <div className="screen-visual">
              <div className="screen-curve" />
              <div className="screen-text">CINEMA SCREEN THIS WAY</div>
            </div>

            {isLoadingSeats ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Clock size={32} color="#f59e0b" style={{ margin: '0 auto 1rem' }} />
                <div>Checking live seat availability...</div>
              </div>
            ) : (
              <div className="seat-matrix">
                {screen.seatLayout.rows.map(rowLetter => {
                  const rowSeats = seats.filter(s => s.row === rowLetter);
                  const tierInfo = screen.seatLayout.tiers.find(t => t.row === rowLetter) || { type: 'REGULAR' as SeatType };

                  return (
                    <div key={rowLetter} className="seat-row">
                      <span className="row-label">{rowLetter}</span>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {rowSeats.map(seat => {
                          const isSelected = selectedSeatNumbers.includes(seat.seatNumber);
                          const isBooked = seat.status === 'BOOKED';

                          let seatClass = 'seat-unit';
                          if (isBooked) {
                            seatClass += ' seat-booked';
                          } else if (isSelected) {
                            seatClass += ' seat-selected';
                          } else if (seat.seatType === 'VIP') {
                            seatClass += ' seat-available-vip';
                          } else if (seat.seatType === 'PREMIUM') {
                            seatClass += ' seat-available-premium';
                          } else {
                            seatClass += ' seat-available-regular';
                          }

                          return (
                            <button
                              key={seat.seatNumber}
                              onClick={() => handleToggleSeat(seat)}
                              disabled={isBooked}
                              className={seatClass}
                              title={`${seat.seatNumber} - ${seat.seatType} ($${seat.price.toFixed(2)}) ${isBooked ? '[BOOKED]' : ''}`}
                            >
                              {seat.seatNumber.slice(1)}
                            </button>
                          );
                        })}
                      </div>

                      <span className="row-label">{rowLetter}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Seat Category Legend */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1.5rem',
                flexWrap: 'wrap',
                marginTop: '2.5rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid rgba(255,255,255,0.06)',
                width: '100%',
                fontSize: '0.8rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="seat-unit seat-available-vip" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>V</div>
                <span>VIP Recliner (1.8x • ${(show.ticketPrice * 1.8).toFixed(2)})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="seat-unit seat-available-premium" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>P</div>
                <span>Premium (1.3x • ${(show.ticketPrice * 1.3).toFixed(2)})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="seat-unit seat-available-regular" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>R</div>
                <span>Regular (1.0x • ${(show.ticketPrice * 1.0).toFixed(2)})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="seat-unit seat-selected" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>✓</div>
                <span>Selected</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="seat-unit seat-booked" style={{ width: '22px', height: '22px', fontSize: '0.65rem' }}>✕</div>
                <span style={{ color: 'var(--text-dim)' }}>Booked (Unavailable)</span>
              </div>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'white', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Ticket size={18} color="#f59e0b" />
              <span>Seat Selection Summary</span>
            </h3>

            {selectedSeatObjects.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                <Ticket size={32} color="#475569" style={{ margin: '0 auto 0.75rem' }} />
                <p style={{ fontSize: '0.85rem' }}>
                  Please click on available seats in the cinema hall to select your tickets.
                </p>
                {formErrors.seats && (
                  <p className="form-error" style={{ marginTop: '0.5rem' }}>
                    {formErrors.seats}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: '1.25rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Selected Seats:</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.4rem' }}>
                    {selectedSeatObjects.map(s => (
                      <span key={s.seatNumber} className="badge badge-green">
                        {s.seatNumber} ({s.seatType} - ${s.price.toFixed(2)})
                      </span>
                    ))}
                  </div>
                </div>

                {/* Price Breakdown List */}
                <div
                  style={{
                    borderTop: '1px solid var(--border-subtle)',
                    paddingTop: '1rem',
                    marginBottom: '1.5rem',
                    fontSize: '0.85rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                    <span>Tickets ({selectedSeatObjects.length}):</span>
                    <span>${pricingBreakdown.subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                    <span>Convenience Fee:</span>
                    <span>${pricingBreakdown.convenienceFee.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                    <span>GST / Taxes (8%):</span>
                    <span>${pricingBreakdown.taxes.toFixed(2)}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: '1px solid var(--border-subtle)',
                      paddingTop: '0.75rem',
                      fontSize: '1.15rem',
                      fontWeight: 800,
                      color: '#fbbf24'
                    }}
                  >
                    <span>Total Amount:</span>
                    <span>${pricingBreakdown.grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (selectedSeatObjects.length === 0) {
                      setFormErrors({ seats: 'Please select at least one seat.' });
                      return;
                    }
                    setCurrentStep(2);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                >
                  <span>Proceed to Customer Details</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: CUSTOMER CONTACT INFORMATION */}
      {currentStep === 2 && (
        <div style={{ maxWidth: '650px', margin: '0 auto' }}>
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
              <User size={22} color="#f59e0b" />
              <div>
                <h3 style={{ fontSize: '1.3rem', color: 'white' }}>Customer Information</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Booking confirmation & ticket QR code will be dispatched to these contact details.
                </p>
              </div>
            </div>

            <form onSubmit={handleProceedToReview}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="form-input"
                  />
                </div>
                {formErrors.name && <div className="form-error">{formErrors.name}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Email Address (for simulated tickets & notifications) *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    placeholder="e.g. customer@cinewave.com"
                    className="form-input"
                  />
                </div>
                {formErrors.email && <div className="form-error">{formErrors.email}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +1 (555) 234-5678"
                    className="form-input"
                  />
                </div>
                {formErrors.phone && <div className="form-error">{formErrors.phone}</div>}
              </div>

              <div
                style={{
                  background: '#0d1322',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.06)',
                  margin: '1.5rem 0',
                  fontSize: '0.85rem'
                }}
              >
                <div style={{ color: 'var(--text-dim)', marginBottom: '0.25rem' }}>Selected Seats:</div>
                <div style={{ fontWeight: 700, color: '#10b981' }}>
                  {selectedSeatObjects.map(s => `${s.seatNumber} (${s.seatType})`).join(', ')} • Total: ${pricingBreakdown.grandTotal.toFixed(2)}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  <ArrowLeft size={16} />
                  <span>Back to Seats</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  <span>Review Booking</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STEP 3: BOOKING REVIEW & PEGA CONFIRMATION GATE */}
      {currentStep === 3 && (
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
              <ShieldCheck size={24} color="#10b981" />
              <div>
                <h3 style={{ fontSize: '1.35rem', color: 'white' }}>Review Booking Summary</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Please review all case parameters before customer confirmation is recorded.
                </p>
              </div>
            </div>

            {/* Structured Review Table */}
            <div
              style={{
                background: '#090e1a',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)' }}>
                <h4 style={{ fontSize: '0.9rem', color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Case Specifications
                </h4>
              </div>

              <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Movie:</span>
                  <strong style={{ color: 'white' }}>{movie.title} ({movie.language})</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Theatre & Location:</span>
                  <strong style={{ color: 'white' }}>{theatre.name} — {theatre.city}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Screen & Format:</span>
                  <span style={{ color: 'white' }}>{screen.name} ({show.format})</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Show Date & Time:</span>
                  <span style={{ color: '#38bdf8', fontWeight: 600 }}>{show.showDate} at {show.startTime}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Selected Seats:</span>
                  <strong style={{ color: '#10b981' }}>
                    {selectedSeatObjects.map(s => `${s.seatNumber} (${s.seatType})`).join(', ')}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Ticket Count:</span>
                  <span>{selectedSeatObjects.length} Tickets</span>
                </div>
              </div>

              {/* Customer Box */}
              <div style={{ padding: '1rem 1.25rem', borderTop: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)' }}>
                <h4 style={{ fontSize: '0.85rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.65rem' }}>
                  Customer Details
                </h4>
                <div style={{ fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div>Name: <strong style={{ color: 'white' }}>{customerName}</strong></div>
                  <div>Email: <span style={{ color: '#cbd5e1' }}>{customerEmail}</span></div>
                  <div>Phone: <span style={{ color: '#cbd5e1' }}>{customerPhone}</span></div>
                </div>
              </div>

              {/* Total Amount Stripe */}
              <div
                style={{
                  padding: '1.25rem',
                  borderTop: '1px solid var(--border-subtle)',
                  background: 'rgba(245, 158, 11, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Grand Total (Inclusive of all taxes)</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fbbf24' }}>
                    ${pricingBreakdown.grandTotal.toFixed(2)}
                  </div>
                </div>
                <span className="badge badge-gold">Ready for Confirmation</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                <ArrowLeft size={16} />
                <span>Edit Details</span>
              </button>
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                disabled={isSubmitting}
                className="btn btn-primary"
                style={{ flex: 1.5 }}
              >
                {isSubmitting ? (
                  <span>Processing Case Lock...</span>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    <span>Confirm & Pay (${pricingBreakdown.grandTotal.toFixed(2)})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: BOOKING CONFIRMATION & DIGITAL PASS DISPLAY */}
      {currentStep === 4 && confirmedBooking && (
        <div style={{ maxWidth: '650px', margin: '0 auto' }}>
          <div className="glass-card" style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(16, 185, 129, 0.15)',
                border: '2px solid #10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
                color: '#10b981',
                boxShadow: '0 0 25px rgba(16, 185, 129, 0.4)'
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <h2 style={{ fontSize: '1.8rem', color: 'white', marginBottom: '0.35rem' }}>
              Booking Confirmed!
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Your case has progressed to <strong>CONFIRMED</strong> status and seat locks are permanent.
            </p>

            <div
              style={{
                background: '#090e1a',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-lg)',
                padding: '1.5rem',
                textAlign: 'left',
                marginBottom: '2rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Booking Reference</span>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#fbbf24', letterSpacing: '0.05em' }}>
                    {confirmedBooking.bookingReference}
                  </div>
                </div>
                <span className="badge status-confirmed">PAID & CONFIRMED</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block' }}>Movie</span>
                  <strong style={{ color: 'white' }}>{movie.title}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block' }}>Theatre</span>
                  <strong style={{ color: 'white' }}>{theatre.name}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block' }}>Date & Time</span>
                  <span style={{ color: '#38bdf8' }}>{show.showDate} at {show.startTime}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block' }}>Confirmed Seats</span>
                  <strong style={{ color: '#10b981' }}>
                    {confirmedBooking.selectedSeats.map(s => s.seatNumber).join(', ')}
                  </strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block' }}>Customer</span>
                  <span style={{ color: 'white' }}>{confirmedBooking.customerDetails.name}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block' }}>Amount Paid</span>
                  <strong style={{ color: '#fbbf24' }}>${confirmedBooking.totalAmount.toFixed(2)}</strong>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={() => setShowDigitalPassModal(true)}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  <Ticket size={18} />
                  <span>View & Download Ticket Pass</span>
                </button>
                <button
                  onClick={() => setShowDigitalPassModal(true)}
                  className="btn btn-secondary"
                  title="Print Pass"
                >
                  <Printer size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  onClick={onViewMyBookings}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  <span>Go to My Bookings</span>
                </button>
                <button
                  onClick={onNavigateHome}
                  className="btn btn-ghost"
                  style={{ flex: 1 }}
                >
                  <span>Book Another Movie</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION GATE MODAL (Pega requirement) */}
      {showConfirmModal && (
        <div className="modal-backdrop" onClick={() => setShowConfirmModal(false)}>
          <div className="modal-content" style={{ maxWidth: '500px' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={22} color="#f59e0b" />
                <h3 style={{ fontSize: '1.2rem', color: 'white' }}>Customer Confirmation Required</h3>
              </div>
            </div>

            <div style={{ padding: '1.5rem', fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
              <p style={{ marginBottom: '1rem' }}>
                Please confirm that the above booking details are correct.
              </p>
              <div
                style={{
                  background: '#0d1322',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.06)',
                  fontSize: '0.85rem'
                }}
              >
                <div>• Movie: <strong>{movie.title}</strong></div>
                <div>• Seats: <strong>{selectedSeatObjects.map(s => s.seatNumber).join(', ')}</strong></div>
                <div>• Total: <strong>${pricingBreakdown.grandTotal.toFixed(2)}</strong></div>
                <div>• Email: <strong>{customerEmail}</strong></div>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.75rem' }}>
                Upon confirmation, selected seats will be marked as BOOKED and an automated ticket pass will be generated.
              </p>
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
                onClick={() => setShowConfirmModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalizeBooking}
                className="btn btn-primary"
              >
                <CheckCircle2 size={16} />
                <span>Confirm Booking</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIGITAL TICKET MODAL */}
      <DigitalTicketModal
        isOpen={showDigitalPassModal}
        booking={confirmedBooking}
        movie={movie}
        theatre={theatre}
        screen={screen}
        show={show}
        onClose={() => setShowDigitalPassModal(false)}
      />
    </div>
  );
};
