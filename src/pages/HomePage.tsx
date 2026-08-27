import React, { useState, useMemo } from 'react';
import { Movie, Theatre, Show } from '../types/index.js';
import { Search, Film, Star, Clock, MapPin, Sparkles, ChevronRight, Calendar, ArrowRight, Play } from 'lucide-react';

interface Props {
  movies: Movie[];
  theatres: Theatre[];
  shows: Show[];
  onSelectMovie: (movie: Movie) => void;
  onSelectTheatre: (theatre: Theatre) => void;
  onBookNow: (movie: Movie) => void;
  onOpenExplainer: () => void;
}

export const HomePage: React.FC<Props> = ({
  movies,
  theatres,
  shows,
  onSelectMovie,
  onSelectTheatre,
  onBookNow,
  onOpenExplainer
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('ALL');
  const [selectedLanguage, setSelectedLanguage] = useState('ALL');
  const [heroIndex, setHeroIndex] = useState(0);

  const featuredMovies = useMemo(() => {
    return movies.filter(m => m.status === 'NOW_SHOWING').slice(0, 3);
  }, [movies]);

  const activeHero = featuredMovies[heroIndex] || movies[0];

  const genres = useMemo(() => {
    const set = new Set<string>();
    movies.forEach(m => {
      m.genre.split(',').forEach(g => set.add(g.trim()));
    });
    return ['ALL', ...Array.from(set)];
  }, [movies]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    movies.forEach(m => set.add(m.language));
    return ['ALL', ...Array.from(set)];
  }, [movies]);

  const filteredMovies = useMemo(() => {
    return movies.filter(m => {
      const matchSearch =
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.genre.toLowerCase().includes(searchQuery.toLowerCase());

      const matchGenre =
        selectedGenre === 'ALL' || m.genre.toLowerCase().includes(selectedGenre.toLowerCase());

      const matchLanguage =
        selectedLanguage === 'ALL' || m.language.toLowerCase() === selectedLanguage.toLowerCase();

      return matchSearch && matchGenre && matchLanguage;
    });
  }, [movies, searchQuery, selectedGenre, selectedLanguage]);

  const nowShowing = filteredMovies.filter(m => m.status === 'NOW_SHOWING');
  const upcoming = filteredMovies.filter(m => m.status === 'UPCOMING');

  return (
    <div>
      {/* Cinematic Hero Section */}
      {activeHero && (
        <section
          style={{
            position: 'relative',
            minHeight: '480px',
            display: 'flex',
            alignItems: 'center',
            backgroundImage: `linear-gradient(to right, #070a11 25%, rgba(7, 10, 17, 0.85) 60%, rgba(7, 10, 17, 0.4) 100%), url(${activeHero.backdrop})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '4rem 0'
          }}
        >
          <div className="container" style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ maxWidth: '650px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
                <span className="badge badge-gold">
                  <Sparkles size={12} />
                  <span>Featured Premiere</span>
                </span>
                <span className="badge badge-crimson">{activeHero.ageRating}</span>
                <span style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 600 }}>
                  ★ {activeHero.rating} / 10
                </span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(2rem, 4vw, 3.2rem)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  marginBottom: '1rem',
                  textShadow: '0 4px 20px rgba(0,0,0,0.8)'
                }}
              >
                {activeHero.title}
              </h1>

              <p
                style={{
                  fontSize: '1rem',
                  color: '#cbd5e1',
                  lineHeight: 1.6,
                  marginBottom: '1.5rem',
                  textShadow: '0 2px 10px rgba(0,0,0,0.8)'
                }}
              >
                {activeHero.description}
              </p>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.5rem',
                  marginBottom: '2rem',
                  fontSize: '0.875rem',
                  color: 'var(--text-muted)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Clock size={16} color="#f59e0b" />
                  <span>{activeHero.duration} mins</span>
                </div>
                <div>•</div>
                <div>{activeHero.genre}</div>
                <div>•</div>
                <div>{activeHero.language}</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => onBookNow(activeHero)}
                  className="btn btn-primary btn-lg"
                >
                  <Film size={18} />
                  <span>Book Tickets Now</span>
                </button>
                <button
                  onClick={() => onSelectMovie(activeHero)}
                  className="btn btn-secondary btn-lg"
                >
                  <span>View Details & Schedule</span>
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Slider Dots */}
              {featuredMovies.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '2.5rem' }}>
                  {featuredMovies.map((m, idx) => (
                    <button
                      key={m.id}
                      onClick={() => setHeroIndex(idx)}
                      style={{
                        width: heroIndex === idx ? '32px' : '10px',
                        height: '10px',
                        borderRadius: 'var(--radius-full)',
                        background: heroIndex === idx ? 'var(--primary)' : 'rgba(255,255,255,0.2)',
                        transition: 'all 0.3s ease'
                      }}
                      title={m.title}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Main Content Area */}
      <div className="container" style={{ marginTop: '2.5rem' }}>
        {/* Search & Multi-Filter Hub */}
        <div
          className="glass-card"
          style={{
            padding: '1.25rem 1.5rem',
            marginBottom: '3rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}
        >
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={18}
              color="#94a3b8"
              style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              placeholder="Search movies, genre, actor, keywords..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.75rem' }}
            />
          </div>

          {/* Genre Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontWeight: 600 }}>Genre:</span>
            <select
              value={selectedGenre}
              onChange={e => setSelectedGenre(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '130px' }}
            >
              {genres.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          {/* Language Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-dim)', fontWeight: 600 }}>Language:</span>
            <select
              value={selectedLanguage}
              onChange={e => setSelectedLanguage(e.target.value)}
              className="form-select"
              style={{ width: 'auto', minWidth: '120px' }}
            >
              {languages.map(l => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Section: Currently Showing Movies */}
        <section style={{ marginBottom: '3.5rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem'
            }}
          >
            <div>
              <h2 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Film size={24} color="#f59e0b" />
                <span>Now Showing</span>
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Select a movie to pick theatres, showtimes, and book your seats
              </p>
            </div>
            <span className="badge badge-gold">{nowShowing.length} Movies Available</span>
          </div>

          {nowShowing.length === 0 ? (
            <div
              className="glass-card"
              style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}
            >
              <Film size={40} color="#475569" style={{ margin: '0 auto 1rem' }} />
              <h3>No movies matched your search filter</h3>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>
                Try clearing your search query or selecting a different genre.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '1.5rem'
              }}
            >
              {nowShowing.map(movie => (
                <div
                  key={movie.id}
                  className="glass-card glass-card-hover"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    position: 'relative'
                  }}
                >
                  {/* Poster Thumbnail */}
                  <div
                    style={{
                      position: 'relative',
                      height: '320px',
                      overflow: 'hidden',
                      cursor: 'pointer'
                    }}
                    onClick={() => onSelectMovie(movie)}
                  >
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.4s ease'
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to top, #141c2e 0%, transparent 60%)'
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '0.75rem',
                        right: '0.75rem',
                        display: 'flex',
                        gap: '0.4rem'
                      }}
                    >
                      <span className="badge badge-gold" style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
                        ★ {movie.rating}
                      </span>
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        top: '0.75rem',
                        left: '0.75rem'
                      }}
                    >
                      <span className="badge badge-crimson">{movie.ageRating}</span>
                    </div>
                  </div>

                  {/* Movie Info */}
                  <div
                    style={{
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <h3
                        onClick={() => onSelectMovie(movie)}
                        style={{
                          fontSize: '1.15rem',
                          color: 'white',
                          marginBottom: '0.35rem',
                          cursor: 'pointer'
                        }}
                      >
                        {movie.title}
                      </h3>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--text-muted)',
                          marginBottom: '0.75rem'
                        }}
                      >
                        {movie.genre}
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                          fontSize: '0.78rem',
                          color: 'var(--text-dim)',
                          marginBottom: '1.25rem'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Clock size={13} color="#f59e0b" />
                          <span>{movie.duration}m</span>
                        </div>
                        <span>•</span>
                        <span>{movie.language}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => onBookNow(movie)}
                        className="btn btn-primary btn-sm"
                        style={{ flex: 1 }}
                      >
                        <Film size={14} />
                        <span>Book Tickets</span>
                      </button>
                      <button
                        onClick={() => onSelectMovie(movie)}
                        className="btn btn-secondary btn-sm"
                        title="View Details"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section: Upcoming Movies */}
        {upcoming.length > 0 && (
          <section style={{ marginBottom: '3.5rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Calendar size={22} color="#06b6d4" />
                <span>Upcoming Releases</span>
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Anticipated blockbusters arriving soon to CineWave screens
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
              {upcoming.map(movie => (
                <div key={movie.id} className="glass-card" style={{ padding: '1rem' }}>
                  <div style={{ height: '240px', borderRadius: '8px', overflow: 'hidden', marginBottom: '0.85rem' }}>
                    <img src={movie.poster} alt={movie.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                  <h4 style={{ fontSize: '1.05rem', color: 'white' }}>{movie.title}</h4>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.25rem 0 0.5rem' }}>{movie.genre}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: '#67e8f9' }}>
                    <span>Releasing: {movie.releaseDate}</span>
                    <span className="badge badge-cyan">Coming Soon</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Section: Popular Theatres */}
        <section style={{ marginBottom: '3.5rem' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <MapPin size={22} color="#e11d48" />
              <span>Popular CineWave Theatres</span>
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Equipped with IMAX Laser, 4DX motion technology, and Dolby Atmos audio
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {theatres.map(theatre => (
              <div
                key={theatre.id}
                className="glass-card glass-card-hover"
                style={{ padding: '1.5rem', cursor: 'pointer' }}
                onClick={() => onSelectTheatre(theatre)}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.2rem', color: 'white' }}>{theatre.name}</h3>
                  <span className="badge badge-gold">{theatre.numberOfScreens} Screens</span>
                </div>
                <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={14} color="#e11d48" />
                  <span>{theatre.address}, {theatre.city}</span>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1.25rem' }}>
                  {theatre.amenities.map((a, i) => (
                    <span key={i} className="badge badge-gray" style={{ fontSize: '0.7rem' }}>
                      {a}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', color: '#f59e0b', fontSize: '0.85rem', fontWeight: 600, gap: '0.35rem' }}>
                  <span>View Today's Shows</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Highlight: Pega Case Management Banner */}
        <section
          style={{
            background: 'linear-gradient(135deg, #1e1b4b, #0f172a)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            borderRadius: 'var(--radius-xl)',
            padding: '2rem 2.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2rem',
            flexWrap: 'wrap',
            marginBottom: '2rem'
          }}
        >
          <div style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Sparkles size={16} color="#fbbf24" />
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', textTransform: 'uppercase' }}>
                Internship Project Demonstration
              </span>
            </div>
            <h3 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.5rem' }}>
              Simulated Pega Enterprise Case Management Engine
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              CineWave demonstrates real-world enterprise architecture: 8-stage case lifecycle, real-time double-booking locks, dynamic seat tier pricing, automatic SLA logging, and simulated customer notification dispatches.
            </p>
          </div>
          <button onClick={onOpenExplainer} className="btn btn-primary btn-lg">
            <span>Explore Case Architecture</span>
            <ArrowRight size={18} />
          </button>
        </section>
      </div>
    </div>
  );
};
