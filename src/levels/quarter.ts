import type { PlaceId } from '../map/quarter/plan';

/** Texts of the first 3D quarter. It is a test of the look: nothing here is a rule of the game. */
export const placeInfo: Readonly<Record<PlaceId, { readonly name: string; readonly text: string }>> = {
  frank: { name: 'Frank’s Garage', text: 'Your first client. The doors go up and down all day, and close for the night.' },
  nora: { name: 'Nora’s Bikes', text: 'People ask if a part fits their bike. The line grows before work and after it.' },
  bakery: { name: 'Rye Bakery', text: 'A neighbour. One day it may need help with its orders.' },
  hotel: { name: 'Harbor Hotel', text: 'Guests write at every hour. The windows show how late it is.' },
  vet: { name: 'Willow Vet', text: 'A neighbour with a full calendar.' },
  books: { name: 'Corner Books', text: 'Three floors of books, and one person who knows where they all are.' },
  home: { name: 'Your apartment', text: 'Your firm works here for now. Requests from the shops come to the roof and go back with an answer.' },
  dental: { name: 'Maple Dental', text: 'A neighbour that moves many appointments every day.' },
  travel: { name: 'Sky Travel', text: 'A neighbour that sells trips, and answers questions about them.' },
};

/** What happens at each stop of the request, see `REQUEST_STOPS`. */
export const requestStory: readonly string[] = [
  'A customer on the quay asks: “Does this chain fit my bike?”',
  'The question reaches Nora’s shop. The shop sends it on to your system.',
  'Your system finds the right page of the catalog, and the model writes an answer from it.',
  'The answer is back at Nora’s. Someone there can still read it first.',
  'The customer has the answer, and did not stand in the line.',
];

/** The building at each stop. The customer waits on the quay. */
export const stopPlaces: readonly (PlaceId | null)[] = [null, 'nora', 'home', 'nora', null];

export const dayTimes = [
  { name: 'Morning', hour: 9.4 },
  { name: 'Afternoon', hour: 16.9 },
  { name: 'Evening', hour: 20.4 },
] as const;
