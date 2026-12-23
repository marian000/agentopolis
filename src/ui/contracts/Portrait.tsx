import type { PortraitInfo } from '../../levels/contracts/contract';

const INK = '#12163A';

/** A client, drawn like Frank but without the cap. */
export function Portrait({ name, look: { back, shirt, skin, hair, style } }: { name: string; look: PortraitInfo }) {
  return (
    <svg className="portrait" viewBox="0 0 120 120" role="img" aria-label={name}>
      <rect width="120" height="120" fill={back} />
      {style === 'long' && <path d="M28 98V52q0-34 32-34t32 34v46z" fill={hair} />}
      {style === 'bun' && <circle cx="60" cy="18" r="13" fill={hair} />}
      <path d="M14 122q4-36 46-36t46 36z" fill={shirt} />
      <path d="M46 78h28v14q-14 12-28 0z" fill={skin} />
      <path d="M46 84q14 9 28 0v5q-14 9-28 0z" fill={INK} opacity="0.14" />
      <rect x="35" y="32" width="50" height="56" rx="24" fill={skin} />
      {style === 'bald' ? (
        <path d="M33 62q-4-18 5-24l2 20zM87 62q4-18-5-24l-2 20z" fill={hair} />
      ) : (
        <path d="M32 54q-1-34 28-34t28 34q-6-14-18-16-22 0-38 16z" fill={hair} />
      )}
      <circle cx="50" cy="59" r="3.5" fill={INK} />
      <circle cx="70" cy="59" r="3.5" fill={INK} />
      <path d="M51 73q9 7 18 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
