import ollama from 'ollama';
import { findProblems, isLabelCorrect, type Booking } from './checkBooking';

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
    console.log('Asking the AI, please wait...');

    const response = await ollama.chat({
        model: 'llama3.2:3b',
        messages: [{ role: 'user', content: prompt }],
        format: bookingSchema,
    });

    const data = JSON.parse(response.message.content);
    console.log(JSON.stringify(data.bookings, null, 2));

    const bookings: Booking[] = data.bookings;
bookings[0].totalprice = -5; // temporary, to test the checker
    for (const booking of bookings) {
        const result = isLabelCorrect(booking) ? '✅ PASS' : '❌ FAIL';
        console.log(result, booking.type, findProblems(booking));
    }
}
main();