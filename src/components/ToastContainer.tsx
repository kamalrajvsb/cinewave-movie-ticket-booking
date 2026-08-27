import React from 'react';
import { useNotifications } from '../context/NotificationContext.js';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        const icons = {
          success: <CheckCircle2 size={18} color="#10b981" />,
          error: <AlertCircle size={18} color="#ef4444" />,
          warning: <AlertTriangle size={18} color="#f59e0b" />,
          info: <Info size={18} color="#3b82f6" />
        };

        const borderColors = {
          success: 'rgba(16, 185, 129, 0.4)',
          error: 'rgba(239, 68, 68, 0.4)',
          warning: 'rgba(245, 158, 11, 0.4)',
          info: 'rgba(59, 130, 246, 0.4)'
        };

        return (
          <div
            key={toast.id}
            className="toast"
            style={{
              borderColor: borderColors[toast.type],
              background: '#0d1322',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: '0.75rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
              <div style={{ marginTop: '2px' }}>{icons[toast.type]}</div>
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>
                  {toast.title}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  {toast.message}
                </div>
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="btn btn-ghost"
              style={{ padding: '0.2rem', color: 'var(--text-dim)' }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
