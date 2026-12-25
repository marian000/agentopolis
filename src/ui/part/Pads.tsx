/** Two brake pads that look the same. Only the hook tells them apart. */
export function Pads({ name, side, isRight }: { name: string; side: 'front' | 'rear'; isRight: boolean }) {
  return (
    <figure className={isRight ? 'pads good' : 'pads bad'}>
      <svg viewBox="0 0 80 52" aria-hidden="true">
        <path d={side === 'rear' ? 'M18 18v-9h12' : 'M62 18v-9h-12'} fill="none" stroke="#12163A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="8" y="18" width="64" height="26" rx="9" fill="#5C6BB5" />
        <rect x="14" y="25" width="52" height="13" rx="5" fill="#2A3266" />
      </svg>
      <figcaption>
        <b>{name}</b>
        <span>{side === 'rear' ? 'For the rear, 2021' : 'For the front, 2021'}</span>
      </figcaption>
    </figure>
  );
}
