import { isKnown } from '../../game/district';
import { causeText, cellsOf, clockOf, dayName, itemOf, messageText, NOTE, PRIVATE, shopTexts, sourceTexts, valueText } from '../../levels/district';
import { isSlip, shopInfo, type Request, type SourceId } from '../../sim/district-city';
import { causeOf, isWrong, sourceOf, type Case, type City } from '../../sim/district';

/** The paper or the message as it came in. */
export function Paper({ request, source, revision }: { request: Request; source: SourceId; revision: number }) {
  if (!isSlip(request)) {
    return (
      <blockquote className="dst-paper message">
        <small>A message to {shopTexts[request.shop].name}</small>
        <p>{messageText(request)}</p>
        {request.private && <p>{PRIVATE}</p>}
      </blockquote>
    );
  }
  return (
    <div className="dst-paper">
      <small>{sourceTexts[source].name}</small>
      <dl>
        {cellsOf(request, revision).map(({ head, value, smudged }) => (
          <div key={head}>
            <dt>{head}</dt>
            <dd className={smudged ? 'smudged' : undefined}>{value}</dd>
          </div>
        ))}
      </dl>
      {request.back !== undefined && <p className="by-hand">{NOTE}</p>}
    </div>
  );
}

export const requestName = (request: Request) => (isSlip(request) ? itemOf(request) : messageText(request));

/** Where a request is now. What is right shows only when somebody looked. */
export function whereabouts(one: Case): string {
  const wrong = isKnown(one) && isWrong(one);
  if (one.state === 'waits') return 'Waits for you';
  if (one.state === 'late') return 'Came too late, done by hand';
  if (one.state === 'hand') return wrong ? 'By hand. Your system would have been wrong' : 'By hand. Your system would have been right';
  const bySam = one.seen?.by === 'sam';
  if (one.end === 'noticed') return 'Wrong, and the client noticed it';
  if (one.end === 'fixed') return bySam ? 'Wrong. Sam put it right afterwards' : 'Wrong. You put it right afterwards';
  if (one.state === 'approved') return !wrong ? 'Checked, and right' : bySam ? 'Wrong. Sam put it right before it left' : 'Wrong. You put it right before it left';
  return one.seen ? 'Opened afterwards, and right' : 'Left without a look';
}

/** One request from its paper to its end. */
export function CaseView({ city, one }: { city: City; one: Case }) {
  const { family } = shopInfo[one.shop];
  const source = sourceOf(city, one.shop);
  const wrong = isKnown(one) && isWrong(one);
  return (
    <div className="dst-case">
      <p className="dst-when">{dayName(one.request.t)}, {clockOf(one.request.t)}. {shopTexts[one.shop].name}</p>
      <Paper request={one.request} source={source} revision={one.revision} />
      <dl className="dst-facts">
        <div><dt>{one.state === 'hand' ? 'Your system would have written' : 'Your system wrote'}</dt><dd>{valueText(family, one.got)}</dd></div>
        <div><dt>What it said</dt><dd>{one.sure ? '“I am sure”' : '“I am not sure”'}</dd></div>
        {wrong && <div className="bad"><dt>Right is</dt><dd>{valueText(family, one.right)}</dd></div>}
        <div><dt>What became of it</dt><dd>{whereabouts(one)}</dd></div>
      </dl>
      {wrong && <p>{causeText(causeOf(one, source), family, source)}</p>}
    </div>
  );
}
