import React from 'react';
import { Film, Clapperboard, MapPin, Ticket, ShieldAlert, LayoutDashboard, Bell, User as UserIcon, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useNotifications } from '../context/NotificationContext.js';

interface Props {
  currentPage: string;
  onNavigate: (page: string) => void;
  onOpenNotifications: () => void;
}

export const Navbar: React.FC<Props> = ({ currentPage, onNavigate, onOpenNotifications }) => {
  const { currentUser, currentRole, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'home', label: 'Movies', icon: <Film size={17} /> },
    { id: 'theatres', label: 'Theatres', icon: <MapPin size={17} /> },
    ...(currentUser
      ? [{ id: 'my-bookings', label: 'My Bookings', icon: <Ticket size={17} /> }]
      : [])
  ];

  const adminStaffItems = [
    ...(currentRole === 'STAFF' || currentRole === 'ADMIN'
      ? [{ id: 'staff', label: 'Staff Desk', icon: <LayoutDashboard size={17} /> }]
      : []),
    ...(currentRole === 'ADMIN'
      ? [{ id: 'admin', label: 'Admin Hub', icon: <ShieldAlert size={17} /> }]
      : [])
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        {/* Brand */}
        <div
          className="brand-logo"
          onClick={() => onNavigate('home')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.65rem' }}
        >
          <div className="brand-icon">
            <Clapperboard size={20} />
          </div>
          <div>
            <span style={{ color: '#ffffff' }}>Cine</span>
            <span style={{ color: '#f59e0b' }}>Wave</span>
            <span
              style={{
                fontSize: '0.65rem',
                textTransform: 'uppercase',
                display: 'block',
                letterSpacing: '0.15em',
                color: '#94a3b8',
                fontWeight: 600,
                lineHeight: 1
              }}
            >
              Enterprise Booking System
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <nav className="nav-links">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          {adminStaffItems.length > 0 && (
            <div style={{ height: '20px', width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 0.5rem' }} />
          )}

          {adminStaffItems.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
              style={{
                color: item.id === 'admin' ? '#f43f5e' : '#fbbf24',
                background: currentPage === item.id ? (item.id === 'admin' ? 'rgba(244,63,94,0.15)' : 'rgba(251,191,36,0.15)') : 'transparent'
              }}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="nav-actions">
          {/* Notifications Bell */}
          <button
            onClick={onOpenNotifications}
            className="btn btn-ghost"
            style={{ position: 'relative', padding: '0.55rem', borderRadius: '50%' }}
            title="Notifications & Simulated Email Inbox"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '2px',
                  right: '2px',
                  background: '#e11d48',
                  color: 'white',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  minWidth: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 3px',
                  boxShadow: '0 0 10px rgba(225, 29, 72, 0.7)'
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Profile Pill */}
          {currentUser ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-subtle)',
                padding: '0.35rem 0.75rem',
                borderRadius: 'var(--radius-full)'
              }}
            >
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f59e0b, #e11d48)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  color: 'white'
                }}
              >
                {currentUser.name.charAt(0)}
              </div>
              <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.825rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {currentUser.name}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--primary)', fontWeight: 700 }}>
                  {currentUser.role}
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => onNavigate('home')}
              className="btn btn-primary btn-sm"
            >
              <UserIcon size={14} />
              <span>Login</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className="btn btn-ghost"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ display: 'none' }} // Can be displayed on mobile via CSS
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
};
