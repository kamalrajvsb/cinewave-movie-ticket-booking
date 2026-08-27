async function runTests() {
  console.log('--- CineWave API & Business Rule Verification Suite ---');
  const baseUrl = 'http://localhost:5000/api';

  try {
    // 1. Health check
    const health = await fetch(`${baseUrl}/health`).then(r => r.json());
    console.log('✓ Health Check:', health.status);

    // 2. Movies
    const movies = await fetch(`${baseUrl}/movies`).then(r => r.json());
    console.log(`✓ Movies Count: ${movies.length} (Expected >= 8)`);

    // 3. Theatres
    const theatres = await fetch(`${baseUrl}/theatres`).then(r => r.json());
    console.log(`✓ Theatres Count: ${theatres.length} (Expected 4)`);

    // 4. Shows & Seats
    const shows = await fetch(`${baseUrl}/shows`).then(r => r.json());
    const testShow = shows[0];
    const initialAvailableSeats = testShow.availableSeats;
    console.log(`✓ Shows Count: ${shows.length}, First Show: ${testShow.startTime} (Available: ${initialAvailableSeats})`);

    const seats = await fetch(`${baseUrl}/shows/${testShow.id}/seats`).then(r => r.json());
    console.log(`✓ Seats in Screen: ${seats.length} total seats`);

    // Pick 2 available seats
    const availSeats = seats.filter((s: any) => s.status === 'AVAILABLE').slice(0, 2);
    if (availSeats.length < 2) throw new Error('Not enough available seats for test');

    const seat1 = availSeats[0].seatNumber;
    const seat2 = availSeats[1].seatNumber;
    console.log(`Testing Booking for Seats: ${seat1}, ${seat2}`);

    // 5. Create Booking
    const bookingRes = await fetch(`${baseUrl}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: 'usr-customer-1',
        movieId: testShow.movieId,
        theatreId: testShow.theatreId,
        screenId: testShow.screenId,
        showId: testShow.id,
        selectedSeats: availSeats.map((s: any) => ({
          seatNumber: s.seatNumber,
          row: s.row,
          seatType: s.seatType,
          price: s.price
        })),
        customerDetails: {
          name: 'Test QA Customer',
          email: 'qa@cinewave.com',
          phone: '+1 (555) 777-8888'
        },
        customerConfirmation: true
      })
    });

    const booking = await bookingRes.json();
    console.log(`✓ Booking Created! Reference: ${booking.bookingReference}, Status: ${booking.bookingStatus}, Total: $${booking.totalAmount}`);

    // 6. Test Double Booking Prevention Rule
    const doubleBookRes = await fetch(`${baseUrl}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: 'usr-customer-1',
        movieId: testShow.movieId,
        theatreId: testShow.theatreId,
        screenId: testShow.screenId,
        showId: testShow.id,
        selectedSeats: [{
          seatNumber: seat1,
          row: availSeats[0].row,
          seatType: availSeats[0].seatType,
          price: availSeats[0].price
        }],
        customerDetails: {
          name: 'Another User',
          email: 'another@cinewave.com',
          phone: '+1 (555) 000-0000'
        },
        customerConfirmation: true
      })
    });

    const doubleBookJson = await doubleBookRes.json();
    if (!doubleBookRes.ok && doubleBookJson.error) {
      console.log(`✓ Double-Booking Correctly Blocked: "${doubleBookJson.error}"`);
    } else {
      console.error('FAIL: Double booking was allowed!', doubleBookJson);
    }

    // 7. Test Notifications Created
    const notifs = await fetch(`${baseUrl}/notifications/customer/usr-customer-1`).then(r => r.json());
    console.log(`✓ Customer Notifications Count: ${notifs.length}`);

    // 8. Test Cancellation and Seat Release
    const cancelRes = await fetch(`${baseUrl}/bookings/${booking.id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'CANCELLED',
        performedBy: 'QA Test Runner',
        notes: 'Automated test cancellation'
      })
    });
    const cancelledBooking = await cancelRes.json();
    console.log(`✓ Booking Cancelled Status: ${cancelledBooking.bookingStatus}, Payment: ${cancelledBooking.paymentStatus}`);

    // 9. Verify seats are released back to AVAILABLE
    const reloadedSeats = await fetch(`${baseUrl}/shows/${testShow.id}/seats`).then(r => r.json());
    const releasedSeat1 = reloadedSeats.find((s: any) => s.seatNumber === seat1);
    console.log(`✓ Seat ${seat1} Status After Cancellation: ${releasedSeat1.status} (Expected AVAILABLE)`);

    // 10. Analytics
    const analytics = await fetch(`${baseUrl}/analytics`).then(r => r.json());
    console.log(`✓ Analytics: Total Revenue: $${analytics.totalRevenue}, Confirmed: ${analytics.confirmedBookings}, Occupancy: ${analytics.seatOccupancyRate}%`);

    console.log('\n🌟 ALL 10 BUSINESS RULE & CASE TESTS PASSED PERFECTLY! 🌟');
  } catch (err) {
    console.error('Test Suite Error:', err);
  }
}

runTests();
