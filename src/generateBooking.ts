import ollama from 'ollama';
import { findProblems, isLabelCorrect, type Booking } from './checkBooking';
import { sendBooking, getBooking } from './sendBooking';
import { writeFileSync } from 'node:fs';

// The "form" the AI must fill in
const bookingSchema = {
    type: 'object',
    properties: {
        bookings: {
            type: 'array',
            minItems: 3,
            maxItems: 3,
            items: {
                type: 'object',
                properties: {
                    type: { type: 'string', enum: ['valid', 'edge', 'invalid'] },
                    reason: { type: 'string' },
                    firstname: { type: 'string' },
                    lastname: { type: 'string' },
                    totalprice: { type: 'number' },
                    depositpaid: { type: 'boolean' },
                    checkin: { type: 'string' },
                    checkout: { type: 'string' },
                },
                required: ['type', 'reason', 'firstname', 'lastname', 'totalprice', 'depositpaid', 'checkin', 'checkout'],
            },
        },
    },
    required: ['bookings'],
};

// Our instructions to the AI
const prompt = `Create 3 hotel bookings as JSON test data:
1. type "valid": a normal booking
2. type "edge": unusual but allowed, for example a one-letter name or a price of 0
3. type "invalid": breaks one rule, for example a negative price or checkout before checkin
Use a different Indian name for each booking.
Dates must be in 2027, in YYYY-MM-DD format.
In "reason", say in a few words why the booking is that type.`;

async function main() {
  const MAX_TRIES = 3;

// Asks the AI for bookings. If any are wrong, tells it why and asks again.
async function createBookings(): Promise<Booking[]> {
  const messages = [{ role: 'user', content: prompt }];

  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    console.log(`Asking the AI, try ${attempt}...`);
    const response = await ollama.chat({ model: 'llama3.2:3b', messages, format: bookingSchema });
    const bookings: Booking[] = JSON.parse(response.message.content).bookings;

    const mistakes: string[] = [];
    for (const booking of bookings) {
      const correct = isLabelCorrect(booking);
      const problems = findProblems(booking);
      console.log(correct ? '✅ PASS' : '❌ FAIL', booking.type, problems);
      if (!correct) {
        mistakes.push(`"${booking.type}" booking: ${problems.join(', ') || 'it must break one rule'}`);
      }
    }

    if (mistakes.length === 0) return bookings;

    messages.push(response.message);
    messages.push({ role: 'user', content: `Fix these mistakes and return all 3 bookings again: ${mistakes.join('; ')}` });
  }

  throw new Error(`Still wrong after ${MAX_TRIES} tries. Please run again.`);
}

async function main() {
  const bookings = await createBookings();
  const results = [];

  for (const booking of bookings) {
    const { status, bookingId } = await sendBooking(booking);
    const saved = bookingId ? await getBooking(bookingId) : null;
    console.log(booking.type, '| API status:', status, '| Saved in API:', saved ? 'yes' : 'no');
    results.push({ ...booking, apiStatus: status, bookingId });
  }

  writeFileSync('test-data.json', JSON.stringify(results, null, 2));
  console.log('Saved to test-data.json');
}

main().catch((error) => console.error(error.message));

}

main();