import { useEffect, useRef, useState, type ReactNode } from 'react';
import { markAt, percentAt, place, poseAt, sceneLength, type Drive, type Look, type Mark } from '../../map/district';
import { prefersReducedMotion } from '../browser';
import { frameBox, VehicleShape } from './shapes';

export interface Name {
  readonly id: string;
  readonly text: string;
  readonly at: readonly [x: number, y: number, z: number];
}

/** A scene to play. A new `id` starts it from the beginning. */
export interface Scene {
  readonly id: number;
  readonly drives: readonly Drive[];
  readonly onEnd: () => void;
  /** Jump to the last picture. */
  readonly skipped?: boolean;
}

export interface StageProps {
  label: string;
  /** What stands north of the main road, and the road itself. */
  behind: ReactNode;
  /** What stands south of it, drawn over the traffic. */
  front: ReactNode;
  names: readonly Name[];
  chosen: string | null;
  onName: (id: string) => void;
  parked?: readonly Drive[];
  scene: Scene | null;
  children?: ReactNode;
}

/** One island with traffic, names as real buttons and marks above the vehicles. */
export function Stage({ label, behind, front, names, chosen, onName, parked = noDrives, scene, children }: StageProps) {
  const time = useSceneTime(scene);
  const drives = scene ? scene.drives : parked;
  // On a narrow screen the buttons are far below the map.
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scene) stage.current?.scrollIntoView({ block: 'nearest' });
  }, [scene?.id]);
  return (
    <div className="district">
      <div className="district-stage" ref={stage}>
        <svg viewBox={frameBox} role="img" aria-label={label}>
          {behind}
          <Traffic drives={drives} time={time} front={false} />
          {front}
          <Traffic drives={drives} time={time} front />
          <Marks drives={drives} time={time} />
        </svg>
        {names.map(({ id, text, at }) => (
          <button key={id} type="button" className={id === chosen ? 'district-name chosen' : 'district-name'} style={percentAt(...at)} aria-pressed={id === chosen} onClick={() => onName(id)}>
            {text}
          </button>
        ))}
        {drives.map((drive) => {
          const pose = drive.label ? poseAt(drive, time) : null;
          return pose && <span key={drive.id} className="drive-label" aria-hidden="true" style={percentAt(pose.x, pose.y, 34)}>{drive.label}</span>;
        })}
      </div>
      {children}
    </div>
  );
}

const noDrives: readonly Drive[] = [];

/** Seconds since the scene started. Stops at the end, or jumps there when the player wants no motion. */
function useSceneTime(scene: Scene | null): number {
  const [clock, setClock] = useState({ id: -1, time: 0 });
  const latest = useRef(scene);
  latest.current = scene;
  const id = scene?.id ?? -1;
  const skipped = scene?.skipped ?? false;
  useEffect(() => {
    const current = latest.current;
    if (!current || skipped) return;
    const length = sceneLength(current.drives) + 0.3;
    let time = prefersReducedMotion() ? length : 0;
    let before = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      // A tab in the background can skip many seconds. Do not jump ahead.
      time += Math.min((now - before) / 1000, 0.1);
      before = now;
      setClock({ id: current.id, time });
      if (time < length) frame = requestAnimationFrame(tick);
      else latest.current?.onEnd();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [id, skipped]);
  if (skipped) return Infinity;
  return clock.id === id ? clock.time : 0;
}

/** Vehicles south of the main road, or past its last building, are drawn over the garage and the office. */
const isInFront = ({ x, y }: { x: number; y: number }) => y > 4.1 || x > 8.4;

const vehicles = Object.fromEntries(
  (['car-red', 'car-blue', 'car-green', 'car-violet', 'truck-easy', 'truck-hard'] as const).flatMap((look) =>
    (['x', 'y'] as const).map((along) => [`${look} ${along}`, <VehicleShape key="shape" look={look} along={along} />]),
  ),
) as Record<`${Look} ${'x' | 'y'}`, ReactNode>;

function Traffic({ drives, time, front }: { drives: readonly Drive[]; time: number; front: boolean }) {
  const origin = place(0, 0);
  return drives
    .map((drive) => ({ drive, pose: poseAt(drive, time) }))
    .filter(({ pose }) => pose && isInFront(pose) === front)
    .sort((a, b) => a.pose!.x + a.pose!.y - b.pose!.x - b.pose!.y)
    .map(({ drive, pose }) => {
      const at = place(pose!.x, pose!.y);
      return (
        <g key={drive.id} transform={`translate(${(at.x - origin.x).toFixed(1)} ${(at.y - origin.y).toFixed(1)})`}>
          {vehicles[`${drive.look} ${pose!.along}`]}
        </g>
      );
    });
}

const markColor: Readonly<Record<Mark, string>> = { good: '#17805A', bad: '#C93A2B', lost: '#12163A', wait: '#8A5A00' };
const markPath: Readonly<Record<Mark, string>> = {
  good: 'M-6 0l4 5 8-10',
  bad: 'M-5-5l10 10M5-5l-10 10',
  lost: 'M-4-3a4 4 0 1 1 5 4l-1 2M0 7v.5',
  wait: 'M0-6v6l5 3',
};

function Marks({ drives, time }: { drives: readonly Drive[]; time: number }) {
  return drives.map((drive) => {
    const found = markAt(drive, time);
    if (!found) return null;
    const at = place(found.at[0], found.at[1], 44 + 30 * found.age);
    return (
      <g key={drive.id} transform={`translate(${at.x} ${at.y})`} opacity={1 - found.age ** 3}>
        <circle r="15" fill={markColor[found.mark]} />
        <path d={markPath[found.mark]} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  });
}
