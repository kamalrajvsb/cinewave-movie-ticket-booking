import React, { useState, useMemo } from 'react';
import { Movie, Theatre, Screen, Show } from '../types/index.js';
import { ArrowLeft, Clock, Calendar, Star, MapPin, Film, Sparkles, Check, ChevronRight } from 'lucide-react';
import { getDateString } from '../../server/seedData.js';

interface Props {
  movie: Movie;
  theatres: Theatre[];
  screens: Screen[];
  shows: Show[];
  onBack: () => void;
  onSelectShow: (show: Show, movie: Movie, theatre: Theatre, screen: Screen) => void;
}

export const MovieDetailsPage: React.FC<Props> = ({
  movie,
  theatres,
  screens,
  shows,
  onBack,
  onSelectShow
}) => {
  const dateOptions = [
    { label: 'Today', date: getDateString(0) },
    { label: 'Tomorrow', date: getDateString(1) },
    { label: 'Day 3', date: getDateString(2) }
  ];

  const [selectedDate, setSelectedDate] = useState<string>(dateOptions[0].date);

  // Group shows for this movie on the selected date by Theatre
  const showsForMovie = useMemo(() => {
    return shows.filter(s => s.movieId === movie.id && s.showDate === selectedDate && s.status === 'ACTIVE');
  }, [shows, movie.id, selectedDate]);

  const theatreShowMap = useMemo(() => {
    const map = new Map<string, { theatre: Theatre; shows: { show: Show; screen: Screen }[] }>();

    theatres.forEach(t => {
      const tShows = showsForMovie
        .filter(s => s.theatreId === t.id)
        .map(s => {
          const screen = screens.find(scr => scr.id === s.screenId) || {
            id: s.screenId,
            theatreId: t.id,
            name: 'Screen 1',
            screenNumber: 1,
            totalSeats: 56,
            seatLayout: { rows: ['A'], cols: 8, tiers: [] }
          };
          return { show: s, screen };
        });

      if (tShows.length > 0) {
        map.set(t.id, { theatre: t, shows: tShows });
      }
    });

    return Array.from(map.values());
  }, [theatres, showsForMovie, screens]);

  return (
    <div>
      {/* Hero Movie Banner */}
      <div
        style={{
          position: 'relative',
          minHeight: '400px',
          backgroundImage: `linear-gradient(to bottom, rgba(7, 10, 17, 0.4) 0%, #070a11 100%), linear-gradient(to right, #070a11 20%, rgba(7, 10, 17, 0.7) 60%, rgba(7, 10, 17, 0.3) 100%), url(${movie.backdrop})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          padding: '2.5rem 0 3rem'
        }}
      >
        <div className="container">
          <button
            onClick={onBack}
            className="btn btn-secondary btn-sm"
            style={{ marginBottom: '2rem' }}
          >
            <ArrowLeft size={16} />
            <span>Back to Movies</span>
          </button>

          <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {/* Poster Card */}
            <div
              style={{
                width: '220px',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-lg)',
                border: '2px solid rgba(255,255,255,0.1)',
                flexShrink: 0
              }}
            >
              <img
                src={movie.poster}
                alt={movie.title}
                style={{ width: '100%', height: '320px', objectFit: 'cover' }}
              />
            </div>

            {/* Movie Synopsis & Details */}
            <div style={{ flex: '1 1 350px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <span className="badge badge-gold">★ {movie.rating} Rating</span>
                <span className="badge badge-crimson">{movie.ageRating}</span>
                <span className="badge badge-cyan">{movie.language}</span>
              </div>

              <h1 style={{ fontSize: 'clamp(2rem, 3.5vw, 2.8rem)', marginBottom: '0.75rem', color: 'white' }}>
                {movie.title}
              </h1>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5rem',
                  color: 'var(--text-muted)',
                  fontSize: '0.9rem',
                  marginBottom: '1.25rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={15} color="#f59e0b" />
                  <span>{movie.duration} minutes</span>
                </div>
                <span>•</span>
                <div>{movie.genre}</div>
                <span>•</span>
                <div>Released: {movie.releaseDate}</div>
              </div>

              <p style={{ fontSize: '0.95rem', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '1.5rem', maxWidth: '750px' }}>
                {movie.description}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '1rem',
                  fontSize: '0.85rem',
                  background: 'rgba(14, 20, 34, 0.7)',
                  padding: '1rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  maxWidth: '750px'
                }}
              >
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.75rem' }}>Director</span>
                  <strong style={{ color: 'white' }}>{movie.director}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-dim)', display: 'block', fontSize: '0.75rem' }}>Starring</span>
                  <strong style={{ color: 'white' }}>{movie.cast.join(', ')}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Showtime Booking Section */}
      <div className="container" style={{ marginTop: '2.5rem' }}>
        {/* Date Selector Strip */}
        <div
          className="glass-card"
          style={{
            padding: '1rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Calendar size={20} color="#f59e0b" />
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'white' }}>Select Show Date</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Choose your preferred viewing day</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {dateOptions.map(opt => {
              const isSelected = selectedDate === opt.date;
              return (
                <button
                  key={opt.date}
                  onClick={() => setSelectedDate(opt.date)}
                  className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ minWidth: '120px' }}
                >
                  <span>{opt.label}</span>
                  <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>({opt.date})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Theatres & Showtimes Grid */}
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.4rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Film size={20} color="#f59e0b" />
            <span>Available Theatres & Showtimes ({selectedDate})</span>
          </h2>

          {theatreShowMap.length === 0 ? (
            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Clock size={36} color="#475569" style={{ margin: '0 auto 1rem' }} />
              <h3>No shows scheduled for {selectedDate}</h3>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                Please select another date above to view available showtimes.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {theatreShowMap.map(({ theatre, shows: tShows }) => (
                <div key={theatre.id} className="glass-card" style={{ padding: '1.75rem' }}>
                  {/* Theatre Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid var(--border-subtle)',
                      paddingBottom: '1rem',
                      marginBottom: '1.25rem',
                      flexWrap: 'wrap',
                      gap: '0.5rem'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem', color: 'white' }}>{theatre.name}</h3>
                        <span className="badge badge-gold">{theatre.city}</span>
                      </div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}>
                        <MapPin size={13} color="#e11d48" />
                        <span>{theatre.address}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                      {theatre.amenities.map((a, idx) => (
                        <span key={idx} className="badge badge-gray" style={{ fontSize: '0.7rem' }}>
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Showtimes List */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                      gap: '1rem'
                    }}
                  >
                    {tShows.map(({ show, screen }) => (
                      <div
                        key={show.id}
                        onClick={() => onSelectShow(show, movie, theatre, screen)}
                        style={{
                          background: '#090e1a',
                          border: '1px solid var(--border-subtle)',
                          borderRadius: 'var(--radius-md)',
                          padding: '1.1rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '0.75rem'
                        }}
                        className="glass-card-hover"
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                            <span className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>
                              {show.format}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>
                              {show.availableSeats} seats left
                            </span>
                          </div>
                          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fbbf24' }}>
                            {show.startTime}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                            {screen.name}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderTop: '1px solid rgba(255,255,255,0.06)',
                            paddingTop: '0.65rem'
                          }}
                        >
                          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white' }}>
                            ${show.ticketPrice.toFixed(2)}
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', fontWeight: 400 }}> /seat</span>
                          </div>
                          <span
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              color: '#38bdf8'
                            }}
                          >
                            <span>Select</span>
                            <ChevronRight size={14} />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
