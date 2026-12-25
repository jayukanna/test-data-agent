export type Booking = {
  type: 'valid' | 'edge' | 'invalid';
  reason: string;
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  checkin: string;
  checkout: string;
};

// Returns a list of broken rules. An empty list means the data is good.
export function findProblems(booking: Booking): string[] {
  const problems: string[] = [];

  if (booking.firstname.trim() === '') problems.push('firstname is empty');
  if (booking.lastname.trim() === '') problems.push('lastname is empty');
  if (booking.totalprice < 0) problems.push('price is negative');
  if (booking.totalprice > 50000) problems.push('price cannot be more than 50000');
  if (booking.checkout <= booking.checkin) problems.push('checkout is not after checkin');

  return problems;
}

// Does the AI's label match the real data?
export function isLabelCorrect(booking: Booking): boolean {
  const problems = findProblems(booking);

  if (booking.type === 'invalid') {
    return problems.length > 0; // should break a rule
  }
  return problems.length === 0; // valid and edge should break none
}