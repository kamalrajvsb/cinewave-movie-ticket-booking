# CineWave – Movie Ticket Booking Management Application

> **Enterprise Movie Ticket Booking Management System designed to demonstrate Pega Case Management workflows, dynamic seat tier pricing, atomic seat locking, and automated SLA audit trails.**

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Problem Statement](#problem-statement)
3. [Objectives](#objectives)
4. [User Roles & Permissions](#user-roles--permissions)
5. [Pega Case Management Lifecycle](#pega-case-management-lifecycle)
6. [Data Model & Entities](#data-model--entities)
7. [Business Rules](#business-rules)
8. [Technology Stack](#technology-stack)
9. [Application Architecture](#application-architecture)
10. [Sample Demonstration Flow](#sample-demonstration-flow)
11. [How to Run Locally](#how-to-run-locally)
12. [Demo Credentials](#demo-credentials)
13. [Mapping to Internship Requirements](#mapping-to-internship-requirements)
14. [Future Enhancements](#future-enhancements)

---

## 1. Project Overview
**CineWave Entertainment** manages movie ticket bookings across multiple theatres and locations. Previously, ticket bookings and tracking were handled through fragmented offline channels and manual emails, resulting in delays, poor visibility, and double-booking risks.

This application provides an automated, full-stack case management solution that mirrors enterprise Pega workflow principles—enabling customers to browse movies, pick theatres and seats, verify price calculations, confirm bookings, receive digital passes, and track lifecycle stages, while providing staff and administrators with operations desks, live seat occupancy inspectors, conflict-free scheduling, and analytics.

---

## 2. Problem Statement
Manual and offline booking processes in multi-theatre entertainment networks lead to:
- High latency between booking requests and customer confirmations.
- Risk of concurrent seat reservations (double bookings).
- Absence of real-time seat occupancy visualization for staff.
- Lack of an auditable lifecycle history for customer support and dispute resolution.
- Complex pricing variations across seat categories (Regular, Premium, VIP) being miscalculated.

---

## 3. Objectives
- **Automated Workflow**: Implement an 8-stage case lifecycle from *Draft Request* to *Customer Notification*.
- **Atomic Concurrency Control**: Prevent double booking through real-time seat lock verification.
- **Dynamic Pricing Engine**: Automatically calculate total costs incorporating seat tiers (Regular: 1.0x, Premium: 1.3x, VIP: 1.8x), convenience fees, and taxes.
- **Digital Pass & Simulated Email Delivery**: Generate branded printable passes with QR codes and dispatch simulated email notifications.
- **Role-Based Portals**: Provide customized environments for Customers, Staff, and Administrators.

---

## 4. User Roles & Permissions

| Role | Access & Capabilities |
| :--- | :--- |
| **CUSTOMER** | • Browse movies, trailers, ratings, and genre tags.<br>• View available theatres and showtimes.<br>• Select seats on interactive cinema hall map.<br>• Submit contact details with validation.<br>• Confirm booking via verification gate.<br>• View & download digital ticket passes with QR codes.<br>• Access "My Bookings" with filter, reprint, and cancellation.<br>• Receive in-app notifications and simulated email confirmations. |
| **STAFF** | • Operations Desk with real-time KPI metrics.<br>• Process, confirm, cancel, or reject customer booking cases.<br>• Live Show Seat Inspector (visual occupied vs available seat map).<br>• View complete Pega case audit trails and SLA logs.<br>• Manage today's theatre schedules. |
| **ADMIN** | • Full system access and administrative control.<br>• Analytics Hub with live revenue charts and occupancy rates.<br>• Movie Catalog Management (CRUD operations).<br>• Theatre & Screen Management.<br>• Show Schedule Manager with automated conflict prevention.<br>• User & Staff Directory.<br>• One-click Demo Database Reset. |

---

## 5. Pega Case Management Lifecycle

```mermaid
graph TD
    A[1. Booking Request] --> B[2. Movie & Show Selection]
    B --> C[3. Seat Availability Check]
    C --> D[4. Booking Details]
    D --> E[5. Customer Confirmation]
    E --> F[6. Booking Processing]
    F --> G[7. Booking Confirmation]
    G --> H[8. Customer Notification]
    
    E -.->|Customer Cancels| I[Case Cancelled]
    G -.->|Post-Booking Cancellation| J[Seats Released & Refunded]
```

### Case Stages:
1. **Booking Request**: Case is initialized and assigned a temporary tracking instance.
2. **Movie & Show Selection**: Theatre, date, screen format (IMAX, 3D, Dolby Atmos), and showtime resolved.
3. **Seat Availability Check**: Live seat matrix queried; locks applied to prevent conflicting selections.
4. **Booking Details**: Customer contact details captured and validated against regex standards.
5. **Customer Confirmation**: Verification gate modal prompts the customer to explicitly approve details.
6. **Booking Processing**: Backend atomic verification, unique reference (`CW-YYYY-XXXXXX`) generated, and seat status permanently updated to `BOOKED`.
7. **Booking Confirmation**: Booking marked `CONFIRMED` and `PAID`. Digital cinema pass generated.
8. **Customer Notification**: Automated in-app notification and simulated email dispatch record created.

### Booking Status Values:
- `DRAFT`
- `REQUESTED`
- `SHOW_SELECTED`
- `AWAITING_CONFIRMATION`
- `CONFIRMED`
- `COMPLETED`
- `CANCELLED`
- `REJECTED`

---

## 6. Data Model & Entities

### 1. `Movie`
- `id`: Unique identifier
- `title`, `description`, `genre`, `language`
- `duration`: Runtime in minutes
- `rating`: e.g., 8.8
- `ageRating`: `PG-13`, `R`, `U/A`
- `releaseDate`, `poster`, `backdrop`, `director`, `cast`
- `status`: `NOW_SHOWING` | `UPCOMING` | `ARCHIVED`

### 2. `Theatre`
- `id`: Unique identifier
- `name`, `location`, `address`, `city`
- `numberOfScreens`: Total screens count
- `status`: `ACTIVE` | `INACTIVE`
- `amenities`: e.g., `IMAX Laser`, `Dolby Atmos`, `VIP Recliners`

### 3. `Screen`
- `id`, `theatreId`, `name`, `screenNumber`, `totalSeats`
- `seatLayout`: Rows (A-G), Columns (8), Tiers (VIP, Premium, Regular)
- `format`: `2D`, `3D`, `IMAX 3D`, `4DX`, `Dolby Atmos`

### 4. `Seat`
- `id`, `screenId`, `seatNumber` (e.g. `A3`, `C4`), `row`
- `seatType`: `VIP` (1.8x) | `PREMIUM` (1.3x) | `REGULAR` (1.0x)
- `price`: Dynamically calculated seat price
- `status`: `AVAILABLE` | `SELECTED` | `BOOKED`

### 5. `Show`
- `id`, `movieId`, `theatreId`, `screenId`
- `showDate`, `startTime`, `endTime`
- `ticketPrice`: Base ticket price
- `availableSeats`: Real-time remaining seat counter
- `status`: `ACTIVE` | `CANCELLED` | `COMPLETED`
- `format`: Projection technology

### 6. `Customer`
- `id`, `name`, `email`, `phone`

### 7. `Booking`
- `id`, `bookingReference` (`CW-2026-000001`)
- `customerId`, `movieId`, `theatreId`, `screenId`, `showId`
- `selectedSeats`: Array of allocated seat numbers and prices
- `numberOfTickets`, `ticketPrice`, `totalAmount`
- `bookingDate`, `bookingStatus`, `customerConfirmation`, `paymentStatus`
- `customerDetails`: `{ name, email, phone }`
- `auditLog`: Array of stage transition timestamps, actors, and notes
- `cancellationReason`

### 8. `Notification`
- `id`, `bookingId`, `customerId`, `type`, `subject`, `message`, `status`, `createdAt`, `recipientEmail`

### 9. `User`
- `id`, `name`, `email`, `role` (`CUSTOMER`, `STAFF`, `ADMIN`), `status`, `phone`

---

## 7. Business Rules

- **RULE 1 (Minimum Selection)**: A booking must contain at least one seat.
- **RULE 2 (Unavailable Seat Protection)**: A customer cannot select or book already booked seats.
- **RULE 3 (Dynamic Pricing Calculation)**: Total amount is automatically computed as: `Subtotal (Seat Prices * Tier Multipliers) + Convenience Fee + Taxes (8%)`.
- **RULE 4 (Confirmation Gate)**: A booking cannot progress to `CONFIRMED` without explicit customer confirmation.
- **RULE 5 (Immutability)**: Confirmed bookings cannot be directly modified; changes require cancellation and re-booking.
- **RULE 6 (Seat Release upon Cancellation)**: When a booking is cancelled, booked seats immediately revert to `AVAILABLE` and the show's `availableSeats` count increments. Cancelled bookings cannot be re-confirmed.
- **RULE 7 (Capacity Tracking)**: Show availability count updates dynamically upon every successful booking and cancellation.
- **RULE 8 (Unique Case Identifiers)**: Booking references strictly follow the pattern `CW-YYYY-XXXXXX`.
- **RULE 9 (Double-Booking Prevention)**: Atomic validation ensures concurrent booking requests for the same seat fail safely with user-friendly warnings.
- **RULE 10 (Contact Validation)**: Customer name, email (valid format), and phone number are strictly validated.
- **RULE 11 (Show Conflict Prevention)**: Scheduling engine prevents overlapping shows on the same screen and date.

---

## 8. Technology Stack

- **Frontend**: React 19, TypeScript, Lucide React Icons, Canvas Confetti.
- **Styling**: Vanilla CSS Design System with Cinema Dark Theme, Glassmorphism, CSS Grid, Flexbox, and Print Stylesheets.
- **Backend API**: Node.js, Express.js REST API.
- **Database & Persistence**: File-backed persistent JSON storage with atomic writes and auto-seeding.
- **Build Tool**: Vite 8.

---

## 9. Application Architecture

```
├── data/
│   └── database.json          # Persistent database file
├── server/
│   ├── index.ts               # Express REST API Server
│   ├── db.ts                  # Persistent Database Service & Business Logic
│   ├── seedData.ts            # Realistic seed catalog (9 movies, 4 theatres, shows)
│   └── testApi.ts             # Automated test suite
├── src/
│   ├── components/
│   │   ├── Navbar.tsx         # Navigation, profile, notifications bell
│   │   ├── RoleSwitcherBanner.tsx # 1-click Viva Demo Role Switcher
│   │   ├── PegaCaseTracker.tsx # 8-Stage Pega Case Lifecycle Stepper
│   │   ├── PegaCaseExplainerModal.tsx # Viva Architecture Explainer Guide
│   │   ├── DigitalTicketModal.tsx # Printable / Downloadable Cinema Pass
│   │   ├── NotificationDrawer.tsx # Simulated Email & Alert Inbox
│   │   ├── ToastContainer.tsx # Real-time floating alerts
│   │   └── Footer.tsx
│   ├── context/
│   │   ├── AuthContext.tsx    # Role-Based Authentication & Switcher
│   │   └── NotificationContext.tsx # In-App Notification Manager
│   ├── pages/
│   │   ├── HomePage.tsx       # Hero showcase, search, genre filter, movies grid
│   │   ├── MovieDetailsPage.tsx # Synopsis, date filters, showtime selectors
│   │   ├── BookingPage.tsx    # Multi-step booking wizard & seat map
│   │   ├── TheatresPage.tsx   # Theatre directory & location schedules
│   │   ├── MyBookingsPage.tsx # Customer pass wallet, cancellation & audit log
│   │   ├── StaffDashboardPage.tsx # Staff desk, booking management, seat inspector
│   │   └── AdminDashboardPage.tsx # Revenue analytics, movie CRUD, show scheduler
│   ├── services/
│   │   └── api.ts             # API Client with fallback resilience
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces & schema definitions
│   ├── App.tsx                # Main Router and State Controller
│   ├── main.tsx               # App entry point
│   ├── index.css              # Custom Cinema Glassmorphism Design System
│   └── vite-env.d.ts          # Vite & CSS declarations
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 10. Sample Demonstration Flow

1. **Customer Experience**:
   - Launch app (defaults to Customer role: *John Doe*).
   - Browse *Now Showing* movies and filter by Genre (e.g. Action) or search *Avengers* or *Dune*.
   - Click **Book Tickets** on *Avengers: Endgame*.
   - Pick date and showtime (e.g., *10:30 AM IMAX 3D* at *CineWave Central*).
   - On the Booking page, interact with the Cinema Hall Seat Layout: select 2 VIP seats (`A1`, `A2`). Observe dynamic price calculation.
   - Click **Proceed to Customer Details**, verify contact information, and click **Review Booking**.
   - Click **Confirm & Pay** to open the Customer Confirmation Gate modal. Click **Confirm Booking**.
   - Enjoy celebration confetti and view the generated reference (e.g., `CW-2026-000103`).
   - Open **View & Download Ticket Pass** to see the digital pass with QR code and print options.
   - Check the top notification bell to see the automated confirmation email.
   - Navigate to **My Bookings** to view the booking card and inspect the **Audit Trail**.

2. **Staff Workflow**:
   - In the top banner, click **Staff (Sarah Connor)** to switch to the Staff role.
   - View the Staff Operations Desk: observe updated KPI counters and the new booking in the table.
   - Open the **Live Show Seat Availability Inspector** and select the show to verify seats `A1` and `A2` are marked red (Occupied/Booked).

3. **Admin Workflow**:
   - In the top banner, click **Admin (Alex Murphy)**.
   - Inspect the **Revenue & Analytics** dashboard, viewing total revenue, occupancy rate, and revenue distribution charts.
   - Test **Movie Management**: add or edit a movie.
   - Test **Show Scheduler**: attempt to create a show and observe conflict validation if timings overlap on the same screen.
   - Click **Reset Demo Data** whenever you wish to restore pristine initial data.

---

## 11. How to Run Locally

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation & Execution
```bash
# 1. Install dependencies
npm install

# 2. Run both Backend Server (Port 5000) and Frontend Vite Client (Port 3000) concurrently
npm run dev

# 3. Open browser at:
http://localhost:3000
```

### Standalone Commands:
- `npm run server`: Runs Express API server on `http://localhost:5000`
- `npm run client`: Runs Vite dev server on `http://localhost:3000`
- `npm run build`: Compiles TypeScript and builds production distribution
- `npx tsx server/testApi.ts`: Runs the automated 10-point business rule verification test suite

---

## 12. Demo Credentials

| Role | User Name | Email | Password / Access |
| :--- | :--- | :--- | :--- |
| **Customer** | John Doe | `customer@cinewave.com` | One-click via Top Role Switcher |
| **Staff** | Sarah Connor | `staff@cinewave.com` | One-click via Top Role Switcher |
| **Admin** | Alex Murphy | `admin@cinewave.com` | One-click via Top Role Switcher |

---

## 13. Mapping to Internship Requirements

### 1. Data Modeling:
- Relational data architecture modeling 9 complete entities: `Movie`, `Theatre`, `Screen`, `Seat`, `Show`, `Customer`, `Booking`, `Notification`, `User`.
- Full normalization with relational foreign keys (`theatreId`, `movieId`, `screenId`, `showId`, `customerId`).

### 2. Case Management:
- Primary case type **"Movie Ticket Booking"** configured with 8 sequential stages, stage gates, SLA tracking, and audit logging.
- Clear state machine with transitions between `DRAFT`, `REQUESTED`, `SHOW_SELECTED`, `AWAITING_CONFIRMATION`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, and `REJECTED`.

### 3. User Interactions:
- Cinema-themed UI featuring glassmorphism, responsive navigation, search and multi-filtering, visual seat maps, modal gates, digital passes with QR codes, and simulated email drawers.

### 4. Business Logic:
- Strict validation rules preventing double booking, enforcing customer confirmation, recalculating dynamic tier prices, and checking show schedule overlaps.

### 5. Automation:
- Automatic unique case ID generation (`CW-YYYY-XXXXXX`).
- Automatic real-time seat status synchronization.
- Automated creation of in-app and simulated email notification records upon case status changes.

---

## 14. Future Enhancements
- Integration with external Payment Gateways (Stripe/PayPal).
- Dynamic AI-driven surge pricing based on show demand.
- Native SMS gateway integration via Twilio.
- Concession stand / snack pre-ordering during seat checkout.

---
*Developed for CineWave Entertainment – Internship Viva & Case Management Project Demonstration.*
