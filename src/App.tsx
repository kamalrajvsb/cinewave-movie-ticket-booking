import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { NotificationProvider, useNotifications } from './context/NotificationContext.js';
import { api } from './services/api.js';
import { Movie, Theatre, Screen, Show } from './types/index.js';
import { Navbar } from './components/Navbar.js';
import { RoleSwitcherBanner } from './components/RoleSwitcherBanner.js';
import { Footer } from './components/Footer.js';
import { PegaCaseExplainerModal } from './components/PegaCaseExplainerModal.js';
import { NotificationDrawer } from './components/NotificationDrawer.js';
import { ToastContainer } from './components/ToastContainer.js';
import { HomePage } from './pages/HomePage.js';
import { MovieDetailsPage } from './pages/MovieDetailsPage.js';
import { BookingPage } from './pages/BookingPage.js';
import { TheatresPage } from './pages/TheatresPage.js';
import { MyBookingsPage } from './pages/MyBookingsPage.js';
import { StaffDashboardPage } from './pages/StaffDashboardPage.js';
import { AdminDashboardPage } from './pages/AdminDashboardPage.js';
import { INITIAL_MOVIES, INITIAL_THEATRES, INITIAL_SCREENS, INITIAL_SHOWS } from '../server/seedData.js';

const MainApplication: React.FC = () => {
  const { currentRole } = useAuth();
  const { isDrawerOpen, setIsDrawerOpen } = useNotifications();

  // App Pages: 'home' | 'movie-details' | 'booking' | 'theatres' | 'my-bookings' | 'staff' | 'admin'
  const [currentPage, setCurrentPage] = useState<string>('home');

  // Master Data State
  const [movies, setMovies] = useState<Movie[]>(INITIAL_MOVIES);
  const [theatres, setTheatres] = useState<Theatre[]>(INITIAL_THEATRES);
  const [screens, setScreens] = useState<Screen[]>(INITIAL_SCREENS);
  const [shows, setShows] = useState<Show[]>(INITIAL_SHOWS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Selected Entities for Detail/Booking
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedShowContext, setSelectedShowContext] = useState<{
    movie: Movie;
    theatre: Theatre;
    screen: Screen;
    show: Show;
  } | null>(null);

  // Explainer Modal
  const [isExplainerOpen, setIsExplainerOpen] = useState<boolean>(false);

  // Fetch Master Data
  const refreshMasterData = useCallback(async () => {
    try {
      const [moviesData, theatresData, screensData, showsData] = await Promise.all([
        api.getMovies().catch(() => INITIAL_MOVIES),
        api.getTheatres().catch(() => INITIAL_THEATRES),
        api.getScreens().catch(() => INITIAL_SCREENS),
        api.getShows().catch(() => INITIAL_SHOWS)
      ]);
      setMovies(moviesData);
      setTheatres(theatresData);
      setScreens(screensData);
      setShows(showsData);
    } catch (err) {
      console.warn('Backend unavailable, using initial client data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMasterData();
  }, [refreshMasterData]);

  // Handle Role-based automatic redirect if on unauthorized page
  useEffect(() => {
    if (currentPage === 'admin' && currentRole !== 'ADMIN') {
      setCurrentPage('home');
    }
    if (currentPage === 'staff' && currentRole !== 'STAFF' && currentRole !== 'ADMIN') {
      setCurrentPage('home');
    }
  }, [currentRole, currentPage]);

  // Navigation Handlers
  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
    setCurrentPage('movie-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTheatre = (theatre: Theatre) => {
    setCurrentPage('theatres');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookNowFromHome = (movie: Movie) => {
    setSelectedMovie(movie);
    setCurrentPage('movie-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectShowToBook = (show: Show, movie: Movie, theatre: Theatre, screen: Screen) => {
    setSelectedShowContext({ show, movie, theatre, screen });
    setCurrentPage('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-container">
      {/* VIVA DEMO ROLE SWITCHER BANNER */}
      <RoleSwitcherBanner onOpenExplainer={() => setIsExplainerOpen(true)} />

      {/* NAVBAR */}
      <Navbar
        currentPage={currentPage}
        onNavigate={page => {
          setCurrentPage(page);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenNotifications={() => setIsDrawerOpen(true)}
      />

      {/* MAIN ROUTED VIEWS */}
      <main className="main-content">
        {currentPage === 'home' && (
          <HomePage
            movies={movies}
            theatres={theatres}
            shows={shows}
            onSelectMovie={handleSelectMovie}
            onSelectTheatre={handleSelectTheatre}
            onBookNow={handleBookNowFromHome}
            onOpenExplainer={() => setIsExplainerOpen(true)}
          />
        )}

        {currentPage === 'movie-details' && selectedMovie && (
          <MovieDetailsPage
            movie={selectedMovie}
            theatres={theatres}
            screens={screens}
            shows={shows}
            onBack={() => setCurrentPage('home')}
            onSelectShow={handleSelectShowToBook}
          />
        )}

        {currentPage === 'booking' && selectedShowContext && (
          <BookingPage
            movie={selectedShowContext.movie}
            theatre={selectedShowContext.theatre}
            screen={selectedShowContext.screen}
            show={selectedShowContext.show}
            onBack={() => setCurrentPage('movie-details')}
            onViewMyBookings={() => setCurrentPage('my-bookings')}
            onNavigateHome={() => setCurrentPage('home')}
          />
        )}

        {currentPage === 'theatres' && (
          <TheatresPage
            theatres={theatres}
            screens={screens}
            shows={shows}
            movies={movies}
            onSelectShow={handleSelectShowToBook}
            onSelectMovie={handleSelectMovie}
          />
        )}

        {currentPage === 'my-bookings' && (
          <MyBookingsPage
            movies={movies}
            theatres={theatres}
            screens={screens}
            shows={shows}
            onNavigateHome={() => setCurrentPage('home')}
          />
        )}

        {currentPage === 'staff' && (currentRole === 'STAFF' || currentRole === 'ADMIN') && (
          <StaffDashboardPage
            movies={movies}
            theatres={theatres}
            screens={screens}
            shows={shows}
            onRefreshData={refreshMasterData}
          />
        )}

        {currentPage === 'admin' && currentRole === 'ADMIN' && (
          <AdminDashboardPage
            movies={movies}
            theatres={theatres}
            screens={screens}
            shows={shows}
            onRefreshData={refreshMasterData}
          />
        )}
      </main>

      {/* FOOTER */}
      <Footer onOpenExplainer={() => setIsExplainerOpen(true)} />

      {/* PEGA CASE ARCHITECTURE EXPLAINER MODAL */}
      <PegaCaseExplainerModal
        isOpen={isExplainerOpen}
        onClose={() => setIsExplainerOpen(false)}
      />

      {/* NOTIFICATION & SIMULATED EMAIL DRAWER */}
      <NotificationDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* TOAST ALERTS */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MainApplication />
      </NotificationProvider>
    </AuthProvider>
  );
}
