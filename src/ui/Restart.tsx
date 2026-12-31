import { useRef } from 'react';
import { create } from 'zustand';
import { useTown } from '../game/district';
import { resetOf, type Loses } from '../game/reset';

/** Counts the fresh starts. The screen is drawn anew after each, so nothing that was only on the screen stays. */
export const useFreshStart = create<{ readonly count: number }>(() => ({ count: 0 }));

const lost: Readonly<Record<Loses, string>> = {
  work: 'You go back to the beginning, and it is the same beginning. What you have done here since then is deleted. That cannot be undone.',
  days: 'You go back to the first day. Your plan for all three days is deleted. That cannot be undone.',
  city: 'This city is deleted, and the same one begins again on its first day. That cannot be undone. Your cities in the other places stay.',
  career: 'This career is gone then, with all its clients, and other firms will write to you. That cannot be undone.',
};

/** Starts the job on this screen over. It asks first. */
export function Restart({ route, name }: { route: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const isScene = useTown(({ scene }) => scene !== null);
  const reset = resetOf(route);
  // A ready moment in the district is only to look at, so there is nothing to start over.
  if (!reset || (route === '#/district' && isScene)) return null;

  function begin() {
    dialog.current?.close();
    reset!.run();
    if (reset!.to) window.location.hash = reset!.to;
    useFreshStart.setState(({ count }) => ({ count: count + 1 }));
  }

  return (
    <>
      <button type="button" className="strip-button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><span>Start over</span></button>
      <dialog ref={dialog} className="restart" aria-labelledby="restart-title">
        <h2 id="restart-title">Start this over?</h2>
        <p><b>{name}</b></p>
        <p>{lost[reset.loses]}</p>
        {(reset.loses === 'work' || reset.loses === 'days') && <p>What you have finished stays finished, and your best results stay.</p>}
        <div className="row">
          <button type="button" className="button light-blue" onClick={() => dialog.current?.close()}>Keep playing</button>
          <button type="button" className="button yellow" onClick={begin}>Start over</button>
        </div>
      </dialog>
    </>
  );
}
