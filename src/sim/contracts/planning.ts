import type { Has, Visit } from './contract';

export type PlanningOption =
  | 'hotel-flow' | 'hotel-agent' | 'books-look' | 'books-tune'
  | 'travel-flow' | 'travel-agent' | 'dental-diagnose' | 'dental-call';
export type Client = 'hotel' | 'books' | 'travel' | 'dental';
export type PlanningOutcome =
  | 'no' | 'invoice' | 'invoice-agent' | 'price' | 'old-price' | 'half' | 'home' | 'diagnosis' | 'doctor';

export function planningVisit(has: Has<PlanningOption>, client: Client): Visit<PlanningOutcome> {
  switch (client) {
    case 'hotel':
      return { stops: [0], outcome: has('hotel-flow') ? 'invoice' : has('hotel-agent') ? 'invoice-agent' : 'no' };
    case 'books':
      return { stops: [1], outcome: has('books-look') ? 'price' : has('books-tune') ? 'old-price' : 'no' };
    case 'travel':
      return { stops: [2], outcome: has('travel-agent') ? 'home' : has('travel-flow') ? 'half' : 'no' };
    case 'dental':
      return { stops: [3], outcome: has('dental-diagnose') ? 'diagnosis' : has('dental-call') ? 'doctor' : 'no' };
  }
}
