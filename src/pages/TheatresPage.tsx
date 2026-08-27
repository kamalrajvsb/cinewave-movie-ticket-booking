import React, { useState } from 'react';
import { Theatre, Screen, Show, Movie } from '../types/index.js';
import { MapPin, Film, Sparkles, Clock, Calendar, ChevronRight, CheckCircle2 } from 'lucide-react';

interface Props {
  theatres: Theatre[];
  screens: Screen[];
  shows: Show[];
  movies: Movie[];
  onSelectShow: (show: Show, movie: Movie, theatre: Theatre, screen: Screen) => void;
  onSelectMovie: (movie: Movie) => void;
}

export const TheatresPage: React.FC<Props> = ({
  theatres,
  screens,
  shows,
  movies,
  onSelectShow,
  onSelectMovie
}) => {
  const [selectedTheatreId, setSelectedTheatreId] = useState<string>(theatres[0]?.id || '');

  const activeTheatre = theatres.find(t => t.id === selectedTheatreId) || theatres[0];
  const activeScreens = screens.filter(s => s.theatreId === activeTheatre?.id);
  const activeShows = shows.filter(s => s.theatreId === activeTheatre?.id && s.status === 'ACTIVE');

  return (
    <div className="container" style={{ marginTop: '2.5rem', paddingBottom: '4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'white' }}>
          <MapPin size={28} color="#e11d48" />
          <span>CineWave Theatres & Screen Locations</span>
        </h1>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Explore luxury cinemas equipped with IMAX 3D, Dolby Atmos acoustic engineering, and VIP recliner seating
        </p>
      </div>

      {/* Theatres Navigation Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
          marginBottom: '2.5rem'
        }}
      >
        {theatres.map(t => {
          const isSelected = t.id === activeTheatre?.id;
          return (
            <div
              key={t.id}
              onClick={() => setSelectedTheatreId(t.id)}
              className={`glass-card ${isSelected ? '' : 'glass-card-hover'}`}
              style={{
                padding: '1.25rem',
                cursor: 'pointer',
                border: `2px solid ${isSelected ? '#f59e0b' : 'var(--border-subtle)'}`,
                background: isSelected ? 'linear-gradient(135deg, #1f293d, #141c2e)' : 'var(--bg-card)',
                boxShadow: isSelected ? '0 0 20px rgba(245, 158, 11, 0.25)' : 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'white' }}>{t.name}</h3>
                <span className="badge badge-gold">{t.numberOfScreens} Screens</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <MapPin size={13} color="#e11d48" />
                <span>{t.city}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Theatre Detail Showcase */}
      {activeTheatre && (
        <div className="glass-card" style={{ padding: '2rem', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1.5rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <h2 style={{ fontSize: '1.6rem', color: 'white' }}>{activeTheatre.name}</h2>
                <span className="badge badge-green">Open & Active</span>
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={16} color="#e11d48" />
                <span>{activeTheatre.address}, {activeTheatre.city}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', maxWidth: '450px' }}>
              {activeTheatre.amenities.map((a, i) => (
                <span key={i} className="badge badge-cyan" style={{ fontSize: '0.75rem' }}>
                  {a}
                </span>
              ))}
            </div>
          </div>

          {/* Current Shows at this Theatre */}
          <div>
            <h3 style={{ fontSize: '1.3rem', color: '#fbbf24', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Film size={20} color="#f59e0b" />
              <span>Today's Playing Schedule at {activeTheatre.name}</span>
            </h3>

            {activeShows.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No active shows currently scheduled at this theatre.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                {activeShows.map(show => {
                  const movie = movies.find(m => m.id === show.movieId);
                  const screen = screens.find(s => s.id === show.screenId);
                  if (!movie || !screen) return null;

                  return (
                    <div
                      key={show.id}
                      className="glass-card-hover"
                      style={{
                        background: '#090e1a',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem'
                      }}
                    >
                      <div style={{ display: 'flex', gap: '1rem' }}>
                        <img
                          src={movie.poster}
                          alt={movie.title}
                          style={{ width: '55px', height: '80px', borderRadius: '6px', objectFit: 'cover' }}
                        />
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.2rem' }}>
                            <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>{movie.ageRating}</span>
                            <span className="badge badge-cyan" style={{ fontSize: '0.65rem' }}>{show.format}</span>
                          </div>
                          <h4 style={{ fontSize: '1rem', color: 'white' }}>{movie.title}</h4>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                            {screen.name}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '0.75rem' }}>
                        <div>
                          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fbbf24' }}>
                            {show.startTime}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#10b981' }}>
                            {show.availableSeats} seats available
                          </div>
                        </div>

                        <button
                          onClick={() => onSelectShow(show, movie, activeTheatre, screen)}
                          className="btn btn-primary btn-sm"
                        >
                          <span>Book</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
