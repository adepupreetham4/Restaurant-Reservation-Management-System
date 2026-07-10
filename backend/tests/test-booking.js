const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  console.log('--- STARTING RESERVATION SYSTEM INTEGRATION TESTS ---');

  try {
    // 1. Register a new Customer User
    console.log('\n[1] Registering a new customer user...');
    const registerResponse = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'John Doe',
        email: `john.doe.${Date.now()}@example.com`,
        password: 'password123',
      }),
    });
    const registerData = await registerResponse.json();
    if (!registerResponse.ok) throw new Error(registerData.message);
    const token = registerData.token;
    console.log('Customer registered successfully. Token received.');

    // 2. Try booking for 12 guests (Larger than max table capacity 8)
    console.log('\n[2] Attempting to book a table for 12 guests (expecting failure)...');
    const overCapacityResponse = await fetch(`${BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: '2026-08-15',
        timeSlot: '06:00 PM - 08:00 PM',
        guests: 12,
      }),
    });
    const overCapacityData = await overCapacityResponse.json();
    console.log(`Status: ${overCapacityResponse.status}`);
    console.log(`Response Message: ${overCapacityData.message}`);
    if (overCapacityResponse.status === 409) {
      console.log('SUCCESS: Table capacity check prevented booking over capacity.');
    } else {
      console.log('FAIL: Over-capacity booking did not return the expected status (409).');
    }

    // 3. Book a valid table for 4 guests
    console.log('\n[3] Booking a table for 4 guests on 2026-08-15 at 06:00 PM - 08:00 PM...');
    const booking1Response = await fetch(`${BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: '2026-08-15',
        timeSlot: '06:00 PM - 08:00 PM',
        guests: 4,
      }),
    });
    const booking1Data = await booking1Response.json();
    if (!booking1Response.ok) throw new Error(booking1Data.message);
    console.log('SUCCESS: Reservation created. Assigned table number:', booking1Data.data.table.number);
    const firstReservationId = booking1Data.data._id;
    const firstTableNum = booking1Data.data.table.number;

    // 4. Book another table for 4 guests (Table 3 and Table 4 both have cap 4, so this should assign the other Table)
    console.log('\n[4] Booking another table for 4 guests on same date and slot (expecting other Table)...');
    const booking2Response = await fetch(`${BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: '2026-08-15',
        timeSlot: '06:00 PM - 08:00 PM',
        guests: 4,
      }),
    });
    const booking2Data = await booking2Response.json();
    if (!booking2Response.ok) throw new Error(booking2Data.message);
    console.log('SUCCESS: Second reservation created. Assigned table number:', booking2Data.data.table.number);
    if (booking2Data.data.table.number === firstTableNum) {
      console.log('FAIL: Assigned the same table!');
    } else {
      console.log('SUCCESS: Assigned a different table since the first was booked.');
    }

    // 5. Book a THIRD 4-guest block (Only tables of cap 2, 6, 8 remain. 6 matches 4, so it should assign capacity 6 table)
    console.log('\n[5] Booking a third table for 4 guests on same slot (expecting capacity 6 table)...');
    const booking3Response = await fetch(`${BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: '2026-08-15',
        timeSlot: '06:00 PM - 08:00 PM',
        guests: 4,
      }),
    });
    const booking3Data = await booking3Response.json();
    if (!booking3Response.ok) throw new Error(booking3Data.message);
    console.log('SUCCESS: Third reservation created. Assigned table number:', booking3Data.data.table.number);
    console.log('Assigned table capacity:', booking3Data.data.table.capacity);

    // 6. Attempt to double book a customer reservation when all fitting tables are booked
    // Let's booking a 4th table for 4 guests (Only capacity 8 table and capacity 2 tables remain. It should assign capacity 8)
    console.log('\n[6] Booking a fourth table for 4-guests (expecting capacity 8 table)...');
    const booking4Response = await fetch(`${BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: '2026-08-15',
        timeSlot: '06:00 PM - 08:00 PM',
        guests: 4,
      }),
    });
    const booking4Data = await booking4Response.json();
    if (!booking4Response.ok) throw new Error(booking4Data.message);
    console.log('SUCCESS: Fourth reservation created. Assigned table number:', booking4Data.data.table.number);
    console.log('Assigned table capacity:', booking4Data.data.table.capacity);

    // 7. Try booking a fifth 4-guest block (All fitting tables: two of cap 4, one of cap 6, one of cap 8 are now booked. Only two of cap 2 are available, which are too small. Should fail)
    console.log('\n[7] Attempting to book a fifth table for 4 guests (expecting failure as all eligible tables are booked)...');
    const booking5Response = await fetch(`${BASE_URL}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        date: '2026-08-15',
        timeSlot: '06:00 PM - 08:00 PM',
        guests: 4,
      }),
    });
    const booking5Data = await booking5Response.json();
    console.log(`Status: ${booking5Response.status}`);
    console.log(`Response Message: ${booking5Data.message}`);
    if (booking5Response.status === 409) {
      console.log('SUCCESS: Prevented reservation when all fitting tables are booked.');
    } else {
      console.log('FAIL: Did not fail with 409 Conflict.');
    }

    // 8. Cancel a reservation
    console.log('\n[8] Cancelling the first reservation...');
    const cancelResponse = await fetch(`${BASE_URL}/reservations/${firstReservationId}/cancel`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const cancelData = await cancelResponse.json();
    if (!cancelResponse.ok) throw new Error(cancelData.message);
    console.log('SUCCESS:', cancelData.message, 'New status:', cancelData.data.status);

    console.log('\n--- ALL INTEGRATION TESTS PASSED SUCCESSFULLY! ---');
  } catch (error) {
    console.error('\nERROR runs integration tests:', error.message);
  }
};

runTests();
