import React from 'react';
import { X, CheckCircle2, Shield, Database, GitBranch, Cpu, Users } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PegaCaseExplainerModal: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '850px' }}
        onClick={e => e.stopPropagation()}
      >
        <div
          style={{
            padding: '1.5rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #1e1b4b, #111827)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #f59e0b, #6366f1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#070a11'
              }}
            >
              <GitBranch size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: 'white' }}>
                Pega Case Management Architecture Guide
              </h3>
              <p style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                Enterprise Case Design, Data Model & Automation Mapping for Viva / Review
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '0.4rem' }}>
            <X size={22} />
          </button>
        </div>

        <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {/* Section 1: Case Lifecycle */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <GitBranch size={18} color="#f59e0b" />
              <h4 style={{ fontSize: '1.05rem', color: '#fbbf24' }}>1. Case Lifecycle & Stages</h4>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              The application implements the <strong>"Movie Ticket Booking"</strong> primary case type with sequential stages, stage gates, and SLA tracking:
            </p>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.75rem'
              }}
            >
              {[
                { stage: '1. Booking Request', desc: 'Case instance spawned with unique ID' },
                { stage: '2. Show Selection', desc: 'Movie, Theatre, Date & Format resolved' },
                { stage: '3. Seat Availability', desc: 'Interactive grid with real-time tier check' },
                { stage: '4. Booking Details', desc: 'Customer info & dynamic price calculation' },
                { stage: '5. Customer Confirmation', desc: 'Mandatory verification modal gate' },
                { stage: '6. Booking Processing', desc: 'Atomic seat lock & reference generated' },
                { stage: '7. Confirmation', desc: 'Status updated to CONFIRMED / PAID' },
                { stage: '8. Notification', desc: 'Email dispatch & in-app alert created' }
              ].map(s => (
                <div
                  key={s.stage}
                  style={{
                    background: '#0d1322',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '8px',
                    padding: '0.75rem'
                  }}
                >
                  <div style={{ fontSize: '0.825rem', fontWeight: 700, color: '#38bdf8' }}>{s.stage}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Data Modeling */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Database size={18} color="#06b6d4" />
              <h4 style={{ fontSize: '1.05rem', color: '#67e8f9' }}>2. Data Entities & Relational Schema</h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              {[
                { name: 'Movie', fields: 'id, title, genre, duration, rating, poster, status' },
                { name: 'Theatre', fields: 'id, name, location, city, numberOfScreens, amenities' },
                { name: 'Screen', fields: 'id, theatreId, name, totalSeats, seatLayout, format' },
                { name: 'Seat', fields: 'id, screenId, seatNumber, row, seatType, price, status' },
                { name: 'Show', fields: 'id, movieId, theatreId, screenId, showDate, times, price' },
                { name: 'Booking', fields: 'id, bookingReference, seats, totalAmount, auditLog, status' },
                { name: 'Customer', fields: 'id, name, email, phone' },
                { name: 'Notification', fields: 'id, bookingId, type, subject, message, status' },
                { name: 'User', fields: 'id, name, email, role (CUSTOMER, STAFF, ADMIN), status' }
              ].map(d => (
                <div
                  key={d.name}
                  style={{
                    background: '#0d1322',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: '8px',
                    padding: '0.75rem'
                  }}
                >
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>{d.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.2rem' }}>{d.fields}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Business Logic & Automation Rules */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Cpu size={18} color="#10b981" />
              <h4 style={{ fontSize: '1.05rem', color: '#6ee7b7' }}>3. Business Rules & Automation</h4>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[
                'Atomic double-booking lock: Seats cannot be reserved concurrently by two requests.',
                'Dynamic seat tier calculation: Regular (1.0x), Premium (1.3x), VIP Recliner (1.8x).',
                'Pega Case Reference Generator: Unique enterprise reference formatted as CW-YYYY-XXXXXX.',
                'Customer Confirmation Gate: Confirmation is required before locking database state.',
                'Automated Show Overlap Conflict Prevention: Prohibits scheduling colliding shows on the same screen.',
                'Show Capacity Auto-Update: Available seats decrement on booking and increment on cancellation.',
                'Automated Notifications: Simulated email & in-app communication records generated instantly.'
              ].map((r, i) => (
                <li
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    fontSize: '0.825rem',
                    color: 'var(--text-main)'
                  }}
                >
                  <CheckCircle2 size={15} color="#10b981" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Section 4: Role Permissions */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Users size={18} color="#f43f5e" />
              <h4 style={{ fontSize: '1.05rem', color: '#fb7185' }}>4. Role-Based Access Control (RBAC)</h4>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              <div style={{ background: '#0d1322', padding: '0.75rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8' }}>CUSTOMER</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                  Browse movies, select seats, verify details, generate tickets, track case status, cancel bookings.
                </div>
              </div>
              <div style={{ background: '#0d1322', padding: '0.75rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fbbf24' }}>STAFF</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                  Process booking requests, inspect live seat occupancy, approve/reject bookings, manage today's shows.
                </div>
              </div>
              <div style={{ background: '#0d1322', padding: '0.75rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f43f5e' }}>ADMIN</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                  Full CRUD across Movies, Theatres, Screens, Shows, Users; revenue analytics & demo data reset.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '1rem 1.5rem',
            borderTop: '1px solid var(--border-subtle)',
            background: 'var(--bg-card)',
            display: 'flex',
            justifyContent: 'flex-end'
          }}
        >
          <button onClick={onClose} className="btn btn-primary">
            Close Guide
          </button>
        </div>
      </div>
    </div>
  );
};
