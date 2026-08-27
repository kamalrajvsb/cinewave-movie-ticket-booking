import React from 'react';
import { useAuth } from '../context/AuthContext.js';
import { Role } from '../types/index.js';
import { ShieldCheck, UserCheck, Briefcase, Sparkles, BookOpen } from 'lucide-react';

interface Props {
  onOpenExplainer: () => void;
}

export const RoleSwitcherBanner: React.FC<Props> = ({ onOpenExplainer }) => {
  const { currentRole, switchRole, currentUser } = useAuth();

  const roles: { role: Role; label: string; icon: React.ReactNode; color: string }[] = [
    {
      role: 'CUSTOMER',
      label: 'Customer (John Doe)',
      icon: <UserCheck size={14} />,
      color: '#06b6d4'
    },
    {
      role: 'STAFF',
      label: 'Staff (Sarah Connor)',
      icon: <Briefcase size={14} />,
      color: '#f59e0b'
    },
    {
      role: 'ADMIN',
      label: 'Admin (Alex Murphy)',
      icon: <ShieldCheck size={14} />,
      color: '#e11d48'
    }
  ];

  return (
    <div className="role-switcher-banner">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#a5b4fc', fontWeight: 700 }}>
          <Sparkles size={14} color="#f59e0b" />
          <span>VIVA DEMO ROLE SWITCHER:</span>
        </span>
        <div className="role-pills">
          {roles.map(r => {
            const isActive = currentRole === r.role;
            return (
              <button
                key={r.role}
                onClick={() => switchRole(r.role)}
                className={`role-pill ${isActive ? 'active' : ''}`}
                style={{
                  background: isActive ? r.color : 'rgba(255, 255, 255, 0.06)',
                  color: isActive ? (r.role === 'STAFF' ? '#070a11' : 'white') : '#94a3b8',
                  borderColor: isActive ? 'white' : 'rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                {r.icon}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <button
          onClick={onOpenExplainer}
          style={{
            background: 'rgba(99, 102, 241, 0.2)',
            border: '1px solid rgba(99, 102, 241, 0.4)',
            color: '#c7d2fe',
            padding: '0.25rem 0.65rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.35rem',
            cursor: 'pointer'
          }}
        >
          <BookOpen size={13} />
          <span>Pega Case Mapping Guide</span>
        </button>
      </div>
    </div>
  );
};
