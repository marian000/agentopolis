import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { buildingInfo } from '../levels/buildings';
import { contracts } from '../levels/contracts';
import { moneyFor, type WeekPlan } from '../game/week';
import { CONTRACTS } from '../levels/contracts/contract';
import { clientSays, seasonStory } from '../levels/contracts/story';
import { bugInfo, dayStory as clinicStory, endOf, everyRepair, hannahSays, messageStory } from '../levels/debug';
import { dealStory, offerText } from '../levels/deal';
import { firmWarning, laterStory, monthStory } from '../levels/firm';
import { agentReport, dayStory, frankTime, questionStory, replayStory, visitStory, weekRow } from '../levels/frank-stories';
import { customers, DAYS, fixInfo, questionInfo, ruleInfo, toolInfo } from '../levels/frank-week';
import { quarterStory } from '../levels/incident';
import type { QuestionId, ToolId } from '../sim/bill';
import { hoursLeft, runJob } from '../sim/contracts/contract';
import { BUGS, bugRules, runMessage } from '../sim/debug';
import type { Offer } from '../sim/deal';
import type { CustomerId, RuleId } from '../sim/desk';
import { emptyPlan, FIRM_CLIENTS, MONTHS, MOVES, nextBill, type FirmPlan } from '../sim/firm';
import { CAUSES, HOTEL_MOVES, playQuarter, startIncident, TEAM_MOVES } from '../sim/incident';
import type { FixId } from '../sim/release';
import { allTexts } from './extract';
import dictionary from './ro';
import { find, setDictionary } from './translate';

const places = (text: string) => [...text.matchAll(/\{([nc]?\d+)[:}]/g)].map((match) => match[1]!);
/** Texts from the source that no player reads as they are. */
const PIECES = /^(<rect|translate\(|Escape$|NFD$|\(prefers|\{0\} \{1\}|guests? ha(s|ve)$|On the first day \{0\}|(Added|Removed): $)/;

beforeAll(() => setDictionary('ro', dictionary));
afterAll(() => setDictionary('en', {}));

const say = (text: string) => find(text).text;
const subsets = <T,>(items: readonly T[]) => items.reduce<T[][]>((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]);
const told = ({ title, text }: { readonly title: string; readonly text: string }) => [title, text];
const unknown = (texts: Iterable<string>) => [...new Set(texts)].filter((text) => !find(text).known);

describe('Romanian', () => {
  it('has every text of the game', () => {
    const missing = [...allTexts('src')].flatMap(([file, texts]) =>
      file.endsWith('-as-code.ts') ? [] : unknown(texts.filter((text) => !PIECES.test(text)).map((text) => text.replace(/\{\d+\}/g, '7'))).map((text) => `${file}: ${text}`));
    expect(missing).toEqual([]);
  });

  it('uses only places that the English text has', () => {
    const wrong = Object.entries(dictionary).filter(([key, text]) => places(text).some((place) => !places(key).includes(place)));
    expect(wrong).toEqual([]);
  });

  it('writes diacritics the Romanian way, and closes every quote', () => {
    const texts = Object.entries(dictionary).filter(([key, text]) => key !== text).map(([, text]) => text);
    expect(texts.filter((text) => /[şţŞŢ“]/.test(text))).toEqual([]);
    expect(texts.filter((text) => text.split('„').length !== text.split('”').length)).toEqual([]);
  });
});

describe('texts put together by the code', () => {
  it('counts like people do', () => {
    expect(['1 credit', '2 credits', '20 credits', '101 credits', '1,040 credits', '2.5 credits'].map(say)).toEqual(
      ['1 credit', '2 credite', '20 de credite', '101 credite', '1.040 de credite', '2,5 credite']);
    expect(say('69.8%')).toBe('69,8%');
    expect(say('9:00')).toBe('9:00');
  });

  it('translates the parts of a sentence too', () => {
    expect(say('1 person must come back tomorrow')).toBe('1 om trebuie să revină mâine');
    expect(say('But 1 person must come back tomorrow, and 12 people got no help.')).toBe('Dar 1 om trebuie să revină mâine, și 12 oameni nu au primit ajutor.');
    expect(say('LLM')).toBe('LLM');
    expect(say('Some new text')).toBe('Some new text');
  });

  it('knows the cards of the buildings', () => {
    expect(unknown((['small-model', 'large-model', 'router', 'system-prompt'] as const).flatMap((kind) => [`Add · ${buildingInfo[kind].price}`, `On the map · ${buildingInfo[kind].price}`]))).toEqual([]);
  });

  it('knows every story of the contracts', () => {
    const texts = CONTRACTS.flatMap((id) =>
      subsets(Object.keys(contracts[id].options)).filter((picked) => hoursLeft(contracts[id], picked) >= 0).flatMap((picked) =>
        (['now', 'later'] as const).flatMap((season) => {
          const { title, text } = seasonStory(contracts[id], picked, season);
          return [title, text, clientSays(contracts[id], picked, season), ...runJob(contracts[id], picked, season).money.map(({ label }) => label)];
        })));
    expect(unknown(texts)).toEqual([]);
  });

  it('knows every story of the week at Frank’s', () => {
    const empty: WeekPlan = { rules: [], fix: null, test: 'new', tools: [] };
    const plans: WeekPlan[] = [
      ...subsets(Object.keys(ruleInfo) as RuleId[]).map((rules) => ({ ...empty, rules })),
      ...subsets(Object.keys(toolInfo) as ToolId[]).map((tools) => ({ ...empty, tools })),
      ...(Object.keys(fixInfo) as FixId[]).flatMap((fix) => (['new', 'old'] as const).flatMap((test) => [{ ...empty, fix, test }, { ...empty, fix, test, rules: ['frank' as RuleId] }])),
    ];
    const texts = plans.flatMap((plan) => [
      ...told(replayStory(plan)),
      agentReport(plan),
      frankTime(plan),
      ...(Object.keys(customers) as CustomerId[]).flatMap((id) => told(visitStory(plan.rules, id))),
      ...(Object.keys(questionInfo) as QuestionId[]).flatMap((id) => told(questionStory(plan.tools, id))),
      ...DAYS.flatMap((day) => [
        ...told(dayStory(plan, day)),
        ...(['week', 'snow'] as const).flatMap((season) => [...Object.values(weekRow(plan, day, season)), ...moneyFor(plan, day, season).map(({ label }) => label)]),
      ]),
    ]);
    expect(unknown(texts)).toEqual([]);
  });

  it('knows every story of the broken programs', () => {
    const texts = BUGS.flatMap((bug) => everyRepair(bug).flatMap((fixes) => [
      ...told(clinicStory(bug, fixes)), hannahSays(bug, fixes), bugInfo[bug].concept.toLowerCase(),
      ...Object.keys(bugRules[bug].messages).flatMap((message) => [`2 × ${bugInfo[bug].messages[message]!.pet}, ${bugInfo[bug].messages[message]!.day}`, `${bugInfo[bug].messages[message]!.pet}, ${bugInfo[bug].messages[message]!.day}`, endOf(runMessage(bug, fixes, message)), ...told(messageStory(bug, fixes, message))]),
    ]));
    expect(unknown(texts)).toEqual([]);
  });

  it('knows every story of the crisis, the promise and the firm', () => {
    const offers = [['changes'], ['changes', 'bags'], ['changes', 'bags', 'refunds'], ['refunds']].flatMap((kinds) =>
      ([98, 95, null] as const).flatMap((promise) => (['friday', 'later'] as const).flatMap((when) => [true, false].flatMap((demo) => [true, false].map((count) => ({ kinds: kinds as Offer['kinds'], promise, when, demo, count }))))));
    const firms: FirmPlan[] = FIRM_CLIENTS.flatMap((id) => MOVES.flatMap((move) => [{}, { [id]: 1 as const }].flatMap((tested) => [{}, { [id]: 1 as const }].map((improved) => ({ ...emptyPlan, signed: [id], tested, improved, moves: { [id]: move } })))));
    firms.push(emptyPlan, { ...emptyPlan, signed: FIRM_CLIENTS, moves: { nora: 'people', hotel: 'people', books: 'people' } });
    const texts = [
      ...offers.flatMap((offer) => [offerText(offer), ...told(dealStory(offer))]),
      ...firms.flatMap((plan) => [...MONTHS.flatMap((month) => [...told(firmWarning(plan, month)), ...told(monthStory(plan, month))]), ...told(laterStory(plan, nextBill(plan)))]),
      ...CAUSES.flatMap((cause) => TEAM_MOVES.flatMap((team) => HOTEL_MOVES.flatMap((hotel) => told(quarterStory(playQuarter(playQuarter(startIncident(cause), 20, { team, hotel }), 20, { team: null, hotel })))))),
    ];
    expect(unknown(texts)).toEqual([]);
  });
});
