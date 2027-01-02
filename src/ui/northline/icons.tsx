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
} as const;
export type IconName = keyof typeof paths;
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="nlg-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
);
