import React from 'react';
import { Clapperboard, Heart, Shield, Code, Server, CheckCircle2 } from 'lucide-react';

interface Props {
  onOpenExplainer: () => void;
}

export const Footer: React.FC<Props> = ({ onOpenExplainer }) => {
  return (
    <footer
      style={{
        background: '#070a11',
        borderTop: '1px solid var(--border-subtle)',
        padding: '3rem 0 2rem',
        color: 'var(--text-muted)'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '2.5rem',
            marginBottom: '2.5rem'
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
              <div className="brand-icon" style={{ width: '28px', height: '28px' }}>
                <Clapperboard size={16} />
              </div>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>
                Cine<span style={{ color: '#f59e0b' }}>Wave</span>
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: 1.6 }}>
              Enterprise Movie Ticket Booking Management System designed to simulate Pega Case Management workflows, dynamic seat tier allocation, and SLA audit logging.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
              <span className="badge badge-green" style={{ textTransform: 'none' }}>
                <CheckCircle2 size={12} />
                <span>Backend Engine: Active (Port 5000)</span>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '0.95rem', color: 'white', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Case Architecture
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <li>
                <button onClick={onOpenExplainer} style={{ color: '#fbbf24', textAlign: 'left' }}>
                  → Pega Case Lifecycle Guide
                </button>
              </li>
              <li>• Atomic Seat Locking Engine</li>
              <li>• Conflict-Free Show Scheduling</li>
              <li>• Automated Reference Generator (`CW-YYYY-XXXXXX`)</li>
              <li>• Role-Based Access Control (RBAC)</li>
            </ul>
          </div>

          {/* Internship Demo Info */}
          <div>
            <h4 style={{ fontSize: '0.95rem', color: 'white', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Project Demonstration
            </h4>
            <div
              style={{
                background: '#0d1322',
                borderRadius: '8px',
                padding: '0.85rem',
                border: '1px solid rgba(255,255,255,0.06)',
                fontSize: '0.8rem'
              }}
            >
              <div style={{ color: '#cbd5e1', fontWeight: 600, marginBottom: '0.3rem' }}>
                Demo Credentials Pre-configured:
              </div>
              <div>Customer: <code style={{ color: '#38bdf8' }}>customer@cinewave.com</code></div>
              <div>Staff Desk: <code style={{ color: '#fbbf24' }}>staff@cinewave.com</code></div>
              <div>Admin Hub: <code style={{ color: '#f43f5e' }}>admin@cinewave.com</code></div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            paddingTop: '1.5rem',
            borderTop: '1px solid rgba(255,255,255,0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.8rem',
            color: 'var(--text-dim)'
          }}
        >
          <div>
            © {new Date().getFullYear()} CineWave Entertainment. Developed for Internship Case Management viva & evaluation.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span>React + TypeScript</span>
            <span>•</span>
            <span>Express REST API</span>
            <span>•</span>
            <span>Persistent Store</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
