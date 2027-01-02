import { useEffect, useState } from 'react';
import { messages, signText, stamp } from '../../levels/northline';
import type { Request, Scan } from '../../sim/northline';
import { prefersReducedMotion } from '../browser';
import { Icon } from '../game/icons';

const PACE = 1100;
const isOurs = (place: string) => /depot|hub/.test(place);

/** The scans of one shipment, as stops. Between two scans nobody knows anything, so the line there is dotted. */
export function Trail({ one, scans }: { one: Request; scans: readonly Scan[] }) {
  /** How many scans have been played, or null when all of them are in sight. */
  const [at, setAt] = useState<number | null>(null);
  const inTime = [...scans].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.parcel - b.parcel));
  const parcels = [...new Set(scans.map(({ parcel }) => parcel))].sort();
  useEffect(() => {
    if (at === null) return;
    const timer = setTimeout(() => setAt(at >= inTime.length ? null : at + 1), PACE);
    return () => clearTimeout(timer);
  }, [at, inTime.length]);
  const played = at ?? inTime.length;
  return (
    <div className="nlg-trail">
      <div className="nlg-trail-head">
        <h3>Raw tracking events</h3>
        <button type="button" className="nl-button" disabled={at !== null} onClick={() => setAt(prefersReducedMotion() ? null : 1)}>Play the scans</button>
      </div>
      {parcels.map((parcel) => {
        const stops = inTime.filter((scan) => scan.parcel === parcel);
        const last = stops.filter((scan) => inTime.indexOf(scan) < played).length - 1;
        return (
          <div key={parcel} className="nlg-lane">
            <p><b>Parcel {parcel}</b></p>
            <ol style={{ '--stops': stops.length + 1 } as React.CSSProperties}>
              {last >= 0 && <i className="nlg-parcel" aria-hidden="true" style={{ '--at': last } as React.CSSProperties}><Icon name="box" /></i>}
              {stops.map((scan, i) => (
                <li key={`${scan.at}${scan.event}`} className={i > last ? 'later' : i === last ? 'now' : ''}>
                  <span className="nlg-stop"><Icon name={isOurs(scan.place) ? 'depot' : 'house'} /></span>
                  <b lang="en">{scan.event}</b>
                  <span lang="en">{scan.place}</span>
                  <small>{stamp(scan.at)}</small>
                  <small>{signText(scan)}</small>
                </li>
              ))}
              <li className="nlg-goal">
                <span className="nlg-stop"><Icon name="house" /></span>
                <b>Going to</b>
                <span lang="en">{one.to}</span>
                <small lang="en">{one.contact}, {messages[one.id]![0]}</small>
              </li>
            </ol>
          </div>
        );
      })}
      <p className="nl-soft">Each stop is one scan. Between two scans nobody recorded anything.</p>
    </div>
  );
}
