/** A valid event payload. Override individual fields per test. */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    code: 'COLDPLAY-HYD-27',
    name: 'Coldplay Live',
    venue: 'Gachibowli Stadium, Hyderabad',
    category: 'concert',
    dateTime: '2027-02-14T19:30:00.000Z',
    price: 2500,
    seatsAvailable: 100,
    ...overrides,
  };
}
