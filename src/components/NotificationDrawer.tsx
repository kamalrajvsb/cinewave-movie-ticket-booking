import React from 'react';
import { X, Bell, Mail, CheckCircle2, AlertCircle, Clock, Trash2 } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext.js';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<Props> = ({ isOpen, onClose }) => {
  const { notifications, markAsRead } = useNotifications();
  const [selectedNotif, setSelectedNotif] = React.useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border-subtle)',
            marginBottom: '1.25rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(245, 158, 11, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fbbf24'
              }}
            >
              <Mail size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.1rem', color: 'white' }}>Notification & Email Inbox</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Simulated real-time customer communications
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding: '0.35rem' }}>
            <X size={20} />
          </button>
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div
            style={{
              padding: '3rem 1rem',
              textAlign: 'center',
              color: 'var(--text-muted)'
            }}
          >
            <Bell size={36} color="#475569" style={{ margin: '0 auto 1rem' }} />
            <h4>No notifications yet</h4>
            <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
              Confirm a booking to see automated confirmation emails arrive here!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {notifications.map(n => {
              const isExpanded = selectedNotif === n.id;
              return (
                <div
                  key={n.id}
                  onClick={() => {
                    markAsRead(n.id);
                    setSelectedNotif(isExpanded ? null : n.id);
                  }}
                  style={{
                    background: n.status === 'UNREAD' ? 'rgba(245, 158, 11, 0.06)' : '#0d1322',
                    border: `1px solid ${n.status === 'UNREAD' ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 255, 255, 0.05)'}`,
                    borderRadius: '10px',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.4rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className={`badge ${n.type.includes('CONFIRMATION') ? 'badge-green' : 'badge-crimson'}`}>
                        {n.type.replace(/_/g, ' ')}
                      </span>
                      {n.status === 'UNREAD' && (
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: '#f59e0b',
                            display: 'inline-block'
                          }}
                        />
                      )}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={11} />
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  <h5 style={{ fontSize: '0.9rem', color: 'white', marginBottom: '0.35rem' }}>
                    {n.subject}
                  </h5>

                  {/* Message Preview or Full */}
                  <div
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                      whiteSpace: isExpanded ? 'pre-line' : 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      lineHeight: 1.5,
                      background: isExpanded ? '#070a11' : 'transparent',
                      padding: isExpanded ? '0.75rem' : '0',
                      borderRadius: '6px',
                      marginTop: isExpanded ? '0.5rem' : '0'
                    }}
                  >
                    {n.message}
                  </div>

                  {n.recipientEmail && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.4rem' }}>
                      Recipient: <strong style={{ color: '#cbd5e1' }}>{n.recipientEmail}</strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
