import type { Booking } from './checkBooking';


const API_URL = 'https://restful-booker.herokuapp.com/booking';

// Sends one booking to the API and returns the status code
export async function sendBooking(booking: Booking) {
  const body = {
    firstname: booking.firstname,
    lastname: booking.lastname,
    totalprice: booking.totalprice,
    depositpaid: booking.depositpaid,
   
    bookingdates: {checkin: booking.checkin,
        checkout: booking.checkout
    },
  };

  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  // Only read the ID if the API accepted the booking
  const bookingId = response.ok ? (await response.json()).bookingid : null;

  return { status: response.status, bookingId };
}
// Reads one booking back from the API
export async function getBooking(bookingId: number) {
  const response = await fetch(`${API_URL}/${bookingId}`, {
    headers: { Accept: 'application/json' },
  });

  return response.ok ? await response.json() : null;
}
                 