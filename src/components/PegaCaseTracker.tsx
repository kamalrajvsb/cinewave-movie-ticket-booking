import React from 'react';
import { Check, Clock, Layers, Sparkles } from 'lucide-react';
import { BookingStatus } from '../types/index.js';

interface Props {
  currentStageIndex: number; // 1 to 8
  status?: BookingStatus;
  caseId?: string;
  showAuditSummary?: boolean;
}

export const PEGA_STAGES = [
  { index: 1, name: 'Booking Request', desc: 'Case initialized & draft created' },
  { index: 2, name: 'Movie & Show Selection', desc: 'Movie, theatre & timing mapped' },
  { index: 3, name: 'Seat Availability', desc: 'Real-time seat layout & tier check' },
  { index: 4, name: 'Booking Details', desc: 'Customer info & dynamic price breakdown' },
  { index: 5, name: 'Customer Confirmation', desc: 'Mandatory customer verification gate' },
  { index: 6, name: 'Booking Processing', desc: 'Atomic seat lock & reference generator' },
  { index: 7, name: 'Booking Confirmation', desc: 'Case marked Confirmed / Paid' },
  { index: 8, name: 'Customer Notification', desc: 'Email & in-app alerts auto-dispatched' }
];

export const PegaCaseTracker: React.FC<Props> = ({
  currentStageIndex,
  status = 'REQUESTED',
  caseId,
  showAuditSummary = false
}) => {
  return (
    <div className="pega-stepper">
      <div className="stepper-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            <Layers size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>Pega Case Management Lifecycle</span>
              {caseId && <span className="badge badge-gold">{caseId}</span>}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Stage-based workflow execution • SLA Tracking • Audit Logging
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Case Status:</span>
          <span className={`badge status-${status.toLowerCase()}`}>
            {status.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      {/* Stepper Stages */}
      <div className="stepper-nodes">
        {PEGA_STAGES.map((stage) => {
          const isCompleted = stage.index < currentStageIndex;
          const isActive = stage.index === currentStageIndex;

          return (
            <div
              key={stage.index}
              className={`stepper-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}
            >
              <div className="step-circle">
                {isCompleted ? (
                  <Check size={18} strokeWidth={3} />
                ) : isActive ? (
                  <Sparkles size={16} />
                ) : (
                  <span>{stage.index}</span>
                )}
              </div>
              <div className="step-label">{stage.name}</div>
            </div>
          );
        })}
      </div>

      {showAuditSummary && (
        <div
          style={{
            marginTop: '0.75rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            color: 'var(--text-dim)'
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={13} />
            <span>Current Stage: <strong>{PEGA_STAGES[currentStageIndex - 1]?.name || 'Completed'}</strong> ({PEGA_STAGES[currentStageIndex - 1]?.desc})</span>
          </span>
          <span style={{ color: '#10b981', fontWeight: 600 }}>✓ SLA Compliant (&lt; 2s)</span>
        </div>
      )}
    </div>
  );
};
