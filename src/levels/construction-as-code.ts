import type { Order, Reading } from '../sim/construction';

/** What the agent built, shortened. Shown code stays code in every language. */
export function programOf(reading: Reading, order: Order, kind: 'tracking' | 'change'): readonly string[] {
  const { number, day, address, shipments, sender } = reading;
  const all = shipments === 'all';
  const tab = all ? '    ' : '';
  const write = kind === 'tracking' ? 'reply(shipment, status)' : order.books ? 'book(shipment, day, place)' : 'draft(shipment, day, place)';
  const retry = kind === 'tracking' || !order.books ? order.reply : order.booking;
  const list = kind === 'tracking' ? 'list_sent()' : 'list_bookings()';
  const waits = kind === 'tracking' || order.books;
  return [
    number === 'text' ? 'number = find(subject) or find(text)' : 'number = find(subject)',
    'if not number: return to_denise()',
    ...(sender === 'named' ? ['if sender not in customer.people: return to_denise()'] : []),
    ...(kind === 'tracking' ? [] : [
      ...(day === 'ask' ? ['if not mail.day: return ask_customer()', 'day = mail.day'] : ['day = mail.day or shipment.day']),
      ...(address === 'person' ? ['if len(mail.places) > 1: return to_denise()', 'place = mail.places[0]'] : [`place = mail.places[${address === 'last' ? '-1' : '0'}]`]),
    ]),
    all ? 'for shipment in mail.shipments:' : 'shipment = mail.shipments[0]',
    tab + write,
    ...(waits ? [
      `${tab}if no_answer:`,
      `${tab}    ${{ again: write, same: write.replace(')', ', same_request_number)'), look: `if not in ${list}: ${write}`, person: 'to_denise()' }[retry]}`,
    ] : []),
  ];
}
export const documentText = `POST /bookings
  Sending the same request_number again is safe.
GET /bookings
  Lists the bookings.
POST /messages
  Same rules as /bookings.
Version 3.1`;
export const answerText = (version: string, asOf: 'now' | 'night') => `{ "booking": "R-770",
  "server": "dispatch/${version}",
  "as_of": "${asOf === 'now' ? 'today 08:14' : 'yesterday 23:00'}" }`;
