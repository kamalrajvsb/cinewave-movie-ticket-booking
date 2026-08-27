import { Movie, Theatre, Screen, Show, User, Booking, Notification } from '../src/types/index.js';

export const INITIAL_MOVIES: Movie[] = [
  {
    id: 'mov-1',
    title: 'Avengers: Endgame',
    description: 'After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos\' actions and restore balance to the universe.',
    genre: 'Action, Sci-Fi, Adventure',
    language: 'English',
    duration: 181,
    rating: 8.4,
    ageRating: 'PG-13',
    releaseDate: '2026-04-26',
    poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    director: 'Anthony Russo, Joe Russo',
    cast: ['Robert Downey Jr.', 'Chris Evans', 'Mark Ruffalo', 'Chris Hemsworth', 'Scarlett Johansson'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=TcMBFSGVi1c'
  },
  {
    id: 'mov-2',
    title: 'Interstellar',
    description: 'When Earth becomes uninhabitable in the future, a farmer and ex-NASA pilot, Joseph Cooper, is tasked to pilot a spacecraft, along with a team of researchers, to find a new planet for humans.',
    genre: 'Sci-Fi, Adventure, Drama',
    language: 'English',
    duration: 169,
    rating: 8.7,
    ageRating: 'PG-13',
    releaseDate: '2026-05-10',
    poster: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    director: 'Christopher Nolan',
    cast: ['Matthew McConaughey', 'Anne Hathaway', 'Jessica Chastain', 'Michael Caine'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=zSWdZVtXT7E'
  },
  {
    id: 'mov-3',
    title: 'Inception',
    description: 'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O., but his tragic past may doom the project and his team.',
    genre: 'Action, Adventure, Sci-Fi',
    language: 'English',
    duration: 148,
    rating: 8.8,
    ageRating: 'PG-13',
    releaseDate: '2026-06-01',
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop&q=80',
    director: 'Christopher Nolan',
    cast: ['Leonardo DiCaprio', 'Joseph Gordon-Levitt', 'Elliot Page', 'Tom Hardy', 'Ken Watanabe'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=YoHD9XEInc0'
  },
  {
    id: 'mov-4',
    title: 'The Dark Knight',
    description: 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
    genre: 'Action, Crime, Drama',
    language: 'English',
    duration: 152,
    rating: 9.0,
    ageRating: 'PG-13',
    releaseDate: '2026-06-15',
    poster: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1200&auto=format&fit=crop&q=80',
    director: 'Christopher Nolan',
    cast: ['Christian Bale', 'Heath Ledger', 'Aaron Eckhart', 'Michael Caine', 'Maggie Gyllenhaal'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=EXeTwQWrcwY'
  },
  {
    id: 'mov-5',
    title: 'Spider-Man: No Way Home',
    description: 'With Spider-Man\'s identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear, forcing Peter to discover what it truly means to be Spider-Man.',
    genre: 'Action, Adventure, Fantasy',
    language: 'English',
    duration: 148,
    rating: 8.2,
    ageRating: 'PG-13',
    releaseDate: '2026-07-01',
    poster: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&auto=format&fit=crop&q=80',
    director: 'Jon Watts',
    cast: ['Tom Holland', 'Zendaya', 'Benedict Cumberbatch', 'Jacob Batalon', 'Willem Dafoe'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=JfVOs4VSpmA'
  },
  {
    id: 'mov-6',
    title: 'Dune: Part Two',
    description: 'Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future.',
    genre: 'Action, Adventure, Sci-Fi',
    language: 'English',
    duration: 166,
    rating: 8.6,
    ageRating: 'PG-13',
    releaseDate: '2026-07-15',
    poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=1200&auto=format&fit=crop&q=80',
    director: 'Denis Villeneuve',
    cast: ['Timothée Chalamet', 'Zendaya', 'Rebecca Ferguson', 'Javier Bardem', 'Austin Butler'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=Way9Dexny3w'
  },
  {
    id: 'mov-7',
    title: 'Top Gun: Maverick',
    description: 'After thirty years, Maverick is still pushing the envelope as a top naval aviator, but must confront ghosts of his past when he leads TOP GUN\'s elite graduates on an impossible mission that demands the ultimate sacrifice from those chosen to fly it.',
    genre: 'Action, Drama',
    language: 'English',
    duration: 130,
    rating: 8.3,
    ageRating: 'PG-13',
    releaseDate: '2026-08-01',
    poster: 'https://images.unsplash.com/photo-1519074069444-1ba4ea16e890?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=1200&auto=format&fit=crop&q=80',
    director: 'Joseph Kosinski',
    cast: ['Tom Cruise', 'Miles Teller', 'Jennifer Connelly', 'Jon Hamm', 'Val Kilmer'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=giXco2jaZ_4'
  },
  {
    id: 'mov-8',
    title: 'Oppenheimer',
    description: 'The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb during World War II, exploring the moral paradoxes and political ramifications of weapons of mass destruction.',
    genre: 'Biography, Drama, History',
    language: 'English',
    duration: 180,
    rating: 8.9,
    ageRating: 'R',
    releaseDate: '2026-08-10',
    poster: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=1200&auto=format&fit=crop&q=80',
    director: 'Christopher Nolan',
    cast: ['Cillian Murphy', 'Emily Blunt', 'Matt Damon', 'Robert Downey Jr.', 'Florence Pugh'],
    status: 'NOW_SHOWING',
    trailerUrl: 'https://www.youtube.com/watch?v=uYPbbksJxIg'
  },
  {
    id: 'mov-9',
    title: 'Avatar: Fire and Ash',
    description: 'Journey back to the vibrant world of Pandora as Jake Sully and Neytiri encounter a fiery, aggressive new Na\'vi clan known as the Ash People.',
    genre: 'Action, Adventure, Sci-Fi',
    language: 'English',
    duration: 190,
    rating: 8.5,
    ageRating: 'PG-13',
    releaseDate: '2026-12-18',
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    backdrop: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    director: 'James Cameron',
    cast: ['Sam Worthington', 'Zoe Saldana', 'Sigourney Weaver', 'Stephen Lang'],
    status: 'UPCOMING'
  }
];

export const INITIAL_THEATRES: Theatre[] = [
  {
    id: 'th-1',
    name: 'CineWave Central',
    location: 'Downtown City Center',
    address: '450 Grand Avenue, Metropolitan Plaza',
    city: 'Metro City',
    numberOfScreens: 4,
    status: 'ACTIVE',
    amenities: ['IMAX Laser', 'Dolby Atmos Sound', 'VIP Recliner Seats', 'Gourmet Food Court', 'Valet Parking'],
    imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'th-2',
    name: 'CineWave Marina',
    location: 'Marina Promenade',
    address: '88 Waterfront Drive, Harbor District',
    city: 'Bay City',
    numberOfScreens: 3,
    status: 'ACTIVE',
    amenities: ['4DX Dynamic Motion', 'Dolby 7.1', 'Lounge Bar', 'Ocean View Terrace', 'Disabled Access'],
    imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'th-3',
    name: 'CineWave Express',
    location: 'Central Transit Hub',
    address: '12 Terminal Skyway, Station Square',
    city: 'Metro City',
    numberOfScreens: 2,
    status: 'ACTIVE',
    amenities: ['Laser Projection', 'Fast-Track Kiosk', 'Snack Bar', 'Direct Metro Subway Link'],
    imageUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=800&auto=format&fit=crop&q=80'
  },
  {
    id: 'th-4',
    name: 'CineWave Grand Mall',
    location: 'Grand Horizon Mall',
    address: '1200 Boulevard Park, 4th Floor Luxury Wing',
    city: 'Apex Heights',
    numberOfScreens: 5,
    status: 'ACTIVE',
    amenities: ['IMAX 3D Dome', 'VIP Butler Service', 'Dolby Atmos', 'Arcade Gaming Zone', 'Free 4-Hour Parking'],
    imageUrl: 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?w=800&auto=format&fit=crop&q=80'
  }
];

const standardLayout = {
  rows: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  cols: 8,
  tiers: [
    { row: 'A', type: 'VIP' as const, priceMultiplier: 1.8 },
    { row: 'B', type: 'VIP' as const, priceMultiplier: 1.8 },
    { row: 'C', type: 'PREMIUM' as const, priceMultiplier: 1.3 },
    { row: 'D', type: 'PREMIUM' as const, priceMultiplier: 1.3 },
    { row: 'E', type: 'REGULAR' as const, priceMultiplier: 1.0 },
    { row: 'F', type: 'REGULAR' as const, priceMultiplier: 1.0 },
    { row: 'G', type: 'REGULAR' as const, priceMultiplier: 1.0 }
  ]
};

export const INITIAL_SCREENS: Screen[] = [
  // CineWave Central
  {
    id: 'scr-1-1',
    theatreId: 'th-1',
    name: 'Screen 1 - IMAX Laser',
    screenNumber: 1,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: 'IMAX 3D'
  },
  {
    id: 'scr-1-2',
    theatreId: 'th-1',
    name: 'Screen 2 - Dolby Atmos',
    screenNumber: 2,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: 'Dolby Atmos'
  },
  {
    id: 'scr-1-3',
    theatreId: 'th-1',
    name: 'Screen 3 - Premium 3D',
    screenNumber: 3,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: '3D'
  },
  {
    id: 'scr-1-4',
    theatreId: 'th-1',
    name: 'Screen 4 - Classic 2D',
    screenNumber: 4,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: '2D'
  },
  // CineWave Marina
  {
    id: 'scr-2-1',
    theatreId: 'th-2',
    name: 'Screen 1 - 4DX Dynamic',
    screenNumber: 1,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: '4DX'
  },
  {
    id: 'scr-2-2',
    theatreId: 'th-2',
    name: 'Screen 2 - Dolby Atmos',
    screenNumber: 2,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: 'Dolby Atmos'
  },
  {
    id: 'scr-2-3',
    theatreId: 'th-2',
    name: 'Screen 3 - Classic 2D',
    screenNumber: 3,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: '2D'
  },
  // CineWave Express
  {
    id: 'scr-3-1',
    theatreId: 'th-3',
    name: 'Screen 1 - Express Digital',
    screenNumber: 1,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: '2D'
  },
  {
    id: 'scr-3-2',
    theatreId: 'th-3',
    name: 'Screen 2 - Express 3D',
    screenNumber: 2,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: '3D'
  },
  // CineWave Grand Mall
  {
    id: 'scr-4-1',
    theatreId: 'th-4',
    name: 'Screen 1 - Grand IMAX',
    screenNumber: 1,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: 'IMAX 3D'
  },
  {
    id: 'scr-4-2',
    theatreId: 'th-4',
    name: 'Screen 2 - VIP Gold Recliner',
    screenNumber: 2,
    totalSeats: 56,
    seatLayout: standardLayout,
    format: 'Dolby Atmos'
  }
];

// Helper to get formatted date string for today and future days
export function getDateString(offsetDays: number = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export const INITIAL_SHOWS: Show[] = [
  // Today's shows for CineWave Central - Screen 1 (IMAX)
  {
    id: 'sh-101',
    movieId: 'mov-1', // Avengers Endgame
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(0),
    startTime: '10:30',
    endTime: '13:45',
    ticketPrice: 15,
    availableSeats: 52,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-102',
    movieId: 'mov-6', // Dune 2
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(0),
    startTime: '14:30',
    endTime: '17:30',
    ticketPrice: 16,
    availableSeats: 50,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-103',
    movieId: 'mov-8', // Oppenheimer
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(0),
    startTime: '18:15',
    endTime: '21:30',
    ticketPrice: 16,
    availableSeats: 54,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-104',
    movieId: 'mov-2', // Interstellar
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(0),
    startTime: '22:00',
    endTime: '01:00',
    ticketPrice: 15,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },

  // Today's shows for CineWave Central - Screen 2 (Dolby Atmos)
  {
    id: 'sh-105',
    movieId: 'mov-3', // Inception
    theatreId: 'th-1',
    screenId: 'scr-1-2',
    showDate: getDateString(0),
    startTime: '11:00',
    endTime: '13:45',
    ticketPrice: 14,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'Dolby Atmos'
  },
  {
    id: 'sh-106',
    movieId: 'mov-4', // Dark Knight
    theatreId: 'th-1',
    screenId: 'scr-1-2',
    showDate: getDateString(0),
    startTime: '14:15',
    endTime: '17:00',
    ticketPrice: 14,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'Dolby Atmos'
  },
  {
    id: 'sh-107',
    movieId: 'mov-5', // Spider-Man
    theatreId: 'th-1',
    screenId: 'scr-1-2',
    showDate: getDateString(0),
    startTime: '17:30',
    endTime: '20:15',
    ticketPrice: 14,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'Dolby Atmos'
  },
  {
    id: 'sh-108',
    movieId: 'mov-7', // Top Gun
    theatreId: 'th-1',
    screenId: 'scr-1-2',
    showDate: getDateString(0),
    startTime: '20:45',
    endTime: '23:15',
    ticketPrice: 14,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'Dolby Atmos'
  },

  // Shows for CineWave Marina
  {
    id: 'sh-201',
    movieId: 'mov-7', // Top Gun Maverick
    theatreId: 'th-2',
    screenId: 'scr-2-1',
    showDate: getDateString(0),
    startTime: '13:00',
    endTime: '15:20',
    ticketPrice: 18,
    availableSeats: 56,
    status: 'ACTIVE',
    format: '4DX'
  },
  {
    id: 'sh-202',
    movieId: 'mov-1', // Avengers Endgame
    theatreId: 'th-2',
    screenId: 'scr-2-1',
    showDate: getDateString(0),
    startTime: '16:00',
    endTime: '19:15',
    ticketPrice: 18,
    availableSeats: 56,
    status: 'ACTIVE',
    format: '4DX'
  },
  {
    id: 'sh-203',
    movieId: 'mov-6', // Dune 2
    theatreId: 'th-2',
    screenId: 'scr-2-2',
    showDate: getDateString(0),
    startTime: '18:00',
    endTime: '21:00',
    ticketPrice: 15,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'Dolby Atmos'
  },

  // Shows for CineWave Grand Mall
  {
    id: 'sh-301',
    movieId: 'mov-8', // Oppenheimer
    theatreId: 'th-4',
    screenId: 'scr-4-1',
    showDate: getDateString(0),
    startTime: '12:30',
    endTime: '15:45',
    ticketPrice: 17,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-302',
    movieId: 'mov-2', // Interstellar
    theatreId: 'th-4',
    screenId: 'scr-4-1',
    showDate: getDateString(0),
    startTime: '16:30',
    endTime: '19:30',
    ticketPrice: 17,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-303',
    movieId: 'mov-5', // Spider-Man
    theatreId: 'th-4',
    screenId: 'scr-4-2',
    showDate: getDateString(0),
    startTime: '19:00',
    endTime: '21:40',
    ticketPrice: 16,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'Dolby Atmos'
  },

  // Tomorrow's shows for advance booking
  {
    id: 'sh-401',
    movieId: 'mov-1',
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(1),
    startTime: '11:00',
    endTime: '14:15',
    ticketPrice: 15,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-402',
    movieId: 'mov-6',
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(1),
    startTime: '15:00',
    endTime: '18:00',
    ticketPrice: 16,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  },
  {
    id: 'sh-403',
    movieId: 'mov-8',
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showDate: getDateString(1),
    startTime: '19:00',
    endTime: '22:15',
    ticketPrice: 16,
    availableSeats: 56,
    status: 'ACTIVE',
    format: 'IMAX 3D'
  }
];

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-customer-1',
    name: 'John Doe',
    email: 'customer@cinewave.com',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    phone: '+1 (555) 234-5678',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-staff-1',
    name: 'Sarah Connor',
    email: 'staff@cinewave.com',
    role: 'STAFF',
    status: 'ACTIVE',
    phone: '+1 (555) 876-5432',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80'
  },
  {
    id: 'usr-admin-1',
    name: 'Alex Murphy',
    email: 'admin@cinewave.com',
    role: 'ADMIN',
    status: 'ACTIVE',
    phone: '+1 (555) 999-0000',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&auto=format&fit=crop&q=80'
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'bk-1001',
    bookingReference: 'CW-2026-000101',
    customerId: 'usr-customer-1',
    movieId: 'mov-1',
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showId: 'sh-101',
    selectedSeats: [
      { seatNumber: 'A3', row: 'A', seatType: 'VIP', price: 27 },
      { seatNumber: 'A4', row: 'A', seatType: 'VIP', price: 27 }
    ],
    numberOfTickets: 2,
    ticketPrice: 15,
    totalAmount: 54,
    bookingDate: getDateString(0),
    bookingStatus: 'CONFIRMED',
    customerConfirmation: true,
    paymentStatus: 'PAID',
    customerDetails: {
      name: 'John Doe',
      email: 'customer@cinewave.com',
      phone: '+1 (555) 234-5678'
    },
    auditLog: [
      { stage: 'Booking Request', timestamp: '2026-08-27 10:12:00', action: 'Created draft case', performedBy: 'John Doe' },
      { stage: 'Show Selection', timestamp: '2026-08-27 10:12:30', action: 'Selected Avengers: Endgame at CineWave Central', performedBy: 'John Doe' },
      { stage: 'Seat Selection', timestamp: '2026-08-27 10:13:10', action: 'Selected VIP Seats A3, A4', performedBy: 'John Doe' },
      { stage: 'Customer Confirmation', timestamp: '2026-08-27 10:14:00', action: 'Explicit customer approval received', performedBy: 'John Doe' },
      { stage: 'Booking Confirmation', timestamp: '2026-08-27 10:14:05', action: 'Booking confirmed, reference CW-2026-000101 generated', performedBy: 'System Engine' },
      { stage: 'Customer Notification', timestamp: '2026-08-27 10:14:06', action: 'Confirmation email & in-app alert dispatched', performedBy: 'Notification Router' }
    ],
    createdAt: '2026-08-27T10:14:05.000Z',
    updatedAt: '2026-08-27T10:14:05.000Z'
  },
  {
    id: 'bk-1002',
    bookingReference: 'CW-2026-000102',
    customerId: 'usr-customer-1',
    movieId: 'mov-6',
    theatreId: 'th-1',
    screenId: 'scr-1-1',
    showId: 'sh-102',
    selectedSeats: [
      { seatNumber: 'C4', row: 'C', seatType: 'PREMIUM', price: 20.8 },
      { seatNumber: 'C5', row: 'C', seatType: 'PREMIUM', price: 20.8 }
    ],
    numberOfTickets: 2,
    ticketPrice: 16,
    totalAmount: 41.6,
    bookingDate: getDateString(0),
    bookingStatus: 'CONFIRMED',
    customerConfirmation: true,
    paymentStatus: 'PAID',
    customerDetails: {
      name: 'John Doe',
      email: 'customer@cinewave.com',
      phone: '+1 (555) 234-5678'
    },
    auditLog: [
      { stage: 'Booking Request', timestamp: '2026-08-27 11:20:00', action: 'Initiated ticket booking case', performedBy: 'John Doe' },
      { stage: 'Customer Confirmation', timestamp: '2026-08-27 11:21:45', action: 'Customer verified details and price', performedBy: 'John Doe' },
      { stage: 'Booking Confirmation', timestamp: '2026-08-27 11:21:50', action: 'Reference CW-2026-000102 generated', performedBy: 'System Engine' }
    ],
    createdAt: '2026-08-27T11:21:50.000Z',
    updatedAt: '2026-08-27T11:21:50.000Z'
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1001',
    bookingId: 'bk-1001',
    customerId: 'usr-customer-1',
    type: 'BOOKING_CONFIRMATION',
    subject: 'CineWave Booking Confirmation: Avengers: Endgame (CW-2026-000101)',
    message: 'Your movie ticket booking has been confirmed successfully.\n\nBooking Reference: CW-2026-000101\nMovie: Avengers: Endgame\nTheatre: CineWave Central (Screen 1 - IMAX Laser)\nDate: Today\nShow Time: 10:30 AM\nSeats: A3, A4 (VIP)\nTotal Paid: $54.00\n\nThank you for choosing CineWave Entertainment.',
    status: 'UNREAD',
    createdAt: '2026-08-27T10:14:06.000Z',
    recipientEmail: 'customer@cinewave.com'
  },
  {
    id: 'notif-1002',
    bookingId: 'bk-1002',
    customerId: 'usr-customer-1',
    type: 'BOOKING_CONFIRMATION',
    subject: 'CineWave Booking Confirmation: Dune: Part Two (CW-2026-000102)',
    message: 'Your movie ticket booking has been confirmed successfully.\n\nBooking Reference: CW-2026-000102\nMovie: Dune: Part Two\nTheatre: CineWave Central (Screen 1 - IMAX Laser)\nDate: Today\nShow Time: 02:30 PM\nSeats: C4, C5 (PREMIUM)\nTotal Paid: $41.60\n\nEnjoy the show!',
    status: 'READ',
    createdAt: '2026-08-27T11:21:51.000Z',
    recipientEmail: 'customer@cinewave.com'
  }
];
