/** Small line drawings for the places and the papers. They only repeat what the text next to them says. */
const paths = {
  mail: 'M3 6h18v12H3z M3 7l9 7 9-7',
  open: 'M3 10l9-6 9 6v10H3z M3 10l9 6 9-6',
  bench: 'M9 3h6 M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3 M8 15h8',
  room: 'M4 5h16v10H4z M8 20h8 M12 15v5',
  board: 'M4 4h7v7H4z M13 4h7v5h-7z M13 11h7v9h-7z M4 13h7v7H4z',
  box: 'M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9',
  depot: 'M3 20V9l9-5 9 5v11 M7 20v-7h10v7 M7 16h10',
  house: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  scan: 'M4 8V4h4 M16 4h4v4 M20 16v4h-4 M8 20H4v-4 M7 12h10',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 4-6 8-6s8 2 8 6',
  pen: 'M4 20l1-5L16 4l4 4L9 19z M14 6l4 4',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l4 2',
  month: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  chart: 'M4 4v16h16 M8 16v-4 M12 16V8 M16 16v-6',
  folder: 'M3 6h6l2 3h10v10H3z',
  search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M15 15l6 6',
  truck: 'M3 6h11v10H3z M14 10h4l3 3v3h-7 M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 19c0-3 3-5 6-5s6 2 6 5 M16 11a3 3 0 1 0-1-5 M17 14c2 0 4 2 4 5',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15 9c-1-2-6-2-6 0s6 1 6 3-5 2-6 0 M12 6v12',
  parts: 'M3 9h5v6H3z M16 4h5v6h-5z M16 14h5v6h-5z M8 12h4 M12 7v10 M12 7h4 M12 17h4',
  place: 'M12 21c5-6 7-9 7-12a7 7 0 1 0-14 0c0 3 2 6 7 12z M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
} as const;
export type IconName = keyof typeof paths;
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="nlg-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
);
