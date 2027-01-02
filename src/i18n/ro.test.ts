import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { buildingInfo } from '../levels/buildings';
import { contracts } from '../levels/contracts';
import * as supply from '../levels/keystone';
import * as warranty from '../levels/summit';
import * as travel from '../levels/bluebird';
import * as repairs from '../levels/harbor';
import * as power from '../levels/cedar';
import * as title from '../levels/fairview';
import * as furniture from '../levels/westbridge';
import * as keystone from '../sim/keystone';
import * as summit from '../sim/summit';
import * as bluebird from '../sim/bluebird';
import * as harbor from '../sim/harbor';
import * as cedar from '../sim/cedar';
import * as fairview from '../sim/fairview';
import * as westbridge from '../sim/westbridge';
import { moneyFor, type WeekPlan } from '../game/week';
import { CONTRACTS } from '../levels/contracts/contract';
import { clientSays, seasonStory } from '../levels/contracts/story';
import { bugInfo, dayStory as clinicStory, endOf, everyRepair, hannahSays, messageStory } from '../levels/debug';
import { dealStory, offerText } from '../levels/deal';
import { firmWarning, laterStory, monthStory } from '../levels/firm';
import { agentReport, dayStory, frankTime, questionStory, replayStory, visitStory, weekRow } from '../levels/frank-stories';
import { customers, DAYS, fixInfo, questionInfo, ruleInfo, toolInfo } from '../levels/frank-week';
import { guards, quarterStory } from '../levels/incident';
import { CLAIMS, frankSays, gusSays, NOTES, noteText, pledgeNote, proofStory, readText, sayText, sheetInfo, sheetStory, pileStory, tripInfo } from '../levels/morning';
import { contractOf, endStory, lineText, noraPiles, ownerSays, proofText, searchInfo, slipText, startStory, stopNames, stopSays, testRows, wishNames, wishNote } from '../levels/weeks';
import {
  agentSays, bubbles, lastStory, linesOf, lookInfo, minutesText, newThing, noteFrom, oldTest, pilotCell, requestInfo, ruleNames, ruleText, viewText, yesterdayCell,
} from '../levels/yesterday';
import type { QuestionId, ToolId } from '../sim/bill';
import { hoursLeft, runJob } from '../sim/contracts/contract';
import { BUGS, bugRules, runMessage } from '../sim/debug';
import type { Offer } from '../sim/deal';
import type { Offer as Offer5, Shop } from '../sim/weeks';
import type { CustomerId, RuleId } from '../sim/desk';
import { emptyPlan, FIRM_CLIENTS, MONTHS, MOVES, nextBill, type FirmPlan } from '../sim/firm';
import { CAUSES, HOTEL_MOVES, playQuarter, startIncident, TEAM_MOVES } from '../sim/incident';
import { isSurprise, mornings, PILES, PLEDGES, PROBLEMS, playMorning, tryOut, type FullBuild } from '../sim/morning';
import type { FixId } from '../sim/release';
import { castOf, check, play, PRICES, reply, resultOf, searchesOf, SHOPS, SUPPORTS, testsOf, waresOf, ways, WISHES, type Move } from '../sim/weeks';
import {
  apply as applyStep, callers, CAUSES as REASONS, count, endOf as endOfCall, FIXES, flaws, LOOKS, pilotDays, pilotOf, playCall, ring, RULE_CHOICES, RULES, yesterday, type Step,
} from '../sim/yesterday';
import { exampleMoves } from '../game/yesterday';
import { awayWeek, endOf as endOfHoliday, HANDS, playHoliday, type Deal } from '../sim/holiday';
import { dayText, dealInfo, guestText, holidayStory, recordText, samSays, signs, sortInfo, truthText } from '../levels/holiday';
import { everyVersion, play as playPart, endOf as endOfPart, PROMISES as PART_PROMISES, testsOf as partTests } from '../sim/part';
import { families, newTests, seasons } from '../sim/part-catalog';
import { crowd, letters, partStory, stopTexts, testsText, versionText } from '../levels/part';
import { againColumn, dayRows, fridayLeft, guestKind, guestMail, guestStory, beforeText, clock, jobsFor, mondayText, paperText, phonesStory, refusal, savedText, stateOf } from '../levels/phones';
import { PAPERS, pickedGuests, replayed } from '../game/phones';
import { apply as applyPhones, CLOSING, clientOf, clockOf as phonesClock, endOf as endOfPhones, friday, fridays, HALF_HOUR, LASTING, spent, startPhones, type Phones } from '../sim/phones';
import { rowsOf } from '../game/change';
import { boxText, eveningStory, happenedTexts, hindsight, mailText, numbers, reasonTexts, rowText, timeLeft, tomorrowText, triedText } from '../levels/change';
import { bestRelease, boxCounts, CHANGES, dayCounts, eveningOf, everyRelease, outcomeOf as outcomeOfChange, play as playChange, reasonsFor, replayed as replayedChange } from '../sim/change';
import { nameOf, wantedOf, wayOf } from '../game/doors';
import * as doors from '../levels/doors';
import { asksOf, clinicOf as vetClinic, endOf as endOfDoors, everyPlan as everyDoors, everySeason as everyClinic, offerOf as offerOfDoors, pilesOf, play as playDoors, PROMISES as DOOR_PROMISES, seasonOf as vetSeason, trace } from '../sim/doors';
import { changedText, letterText, lineNote, oldSlips, readingText, shopSays, twiceStory, versionText as twiceVersion, weekTexts, whyText } from '../levels/twice';
import { apply as applyTwice, askedSoFar, endOf as endOfTwice, judge, linesAt, needs, play as playTwice, seasons as twiceSeasons, startJob, type Goes, type Shape } from '../sim/twice';
import { dangersOf, happenedIn, pilesOf as rolloutPiles } from '../game/rollout';
import * as northline from '../levels/northline';
import * as freight from '../sim/northline';
import * as building from '../levels/construction';
import * as site from '../sim/construction';
import * as handover from '../levels/pilot';
import * as pilots from '../sim/pilot';
import * as folder from '../levels/brightwater';
import * as homes from '../sim/brightwater';
import * as print from '../levels/redwood';
import * as shop from '../sim/redwood';
import * as firms from '../levels/career';
import * as months from '../sim/career';
import * as rollout from '../levels/rollout';
import { afterSigning, everyEarly, everyLate, forecast as rolloutForecast, KINDS as SHOP_KINDS, NOTHING_LATER, play as playRollout, quarterOf, resultOf as resultOfRollout, sizesOf, type Step as RolloutStep } from '../sim/rollout';
import { allTexts } from './extract';
import dictionary from './ro';
import { find, setDictionary } from './translate';

const places = (text: string) => [...text.matchAll(/\{([nc]?\d+)[:}]/g)].map((match) => match[1]!);
/** Texts from the source that no player reads as they are. */
const PIECES = /^(<rect|translate\(|Escape$|NFD$|\((prefers|pointer)|\{0\} \{1\}|guests? ha(s|ve)$|On the first day \{0\}|(Added|Removed): $|700 \d*(\{0\})?px |The (3D city|map) could not start$|(hub dynamo|two batteries|very (tall|wide))$)/;
/** Shown code stays code, and shaders are only for the graphics chip. */
const CODE = /(-as-code|quarter\/material)\.ts$/;

beforeAll(() => setDictionary('ro', dictionary));
afterAll(() => setDictionary('en', {}));

const say = (text: string) => find(text).text;
const subsets = <T,>(items: readonly T[]) => items.reduce<T[][]>((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]);
const told = ({ title, text }: { readonly title: string; readonly text: string }) => [title, text];
const unknown = (texts: Iterable<string>) => [...new Set(texts)].filter((text) => !find(text).known);

describe('Romanian', () => {
  it('keeps the full stop behind an amount of money', () => {
    expect(find('Pays $240.').text).toBe('Plătește 240 $.');
    expect(find('Pays $1,240').text).toBe('Plătește 1.240 $');
  });

  it('has every text of the game', () => {
    const missing = [...allTexts('src')].flatMap(([file, texts]) =>
      CODE.test(file) ? [] : unknown(texts.filter((text) => !PIECES.test(text)).map((text) => text.replace(/\{\d+\}/g, '7'))).map((text) => `${file}: ${text}`));
    expect(missing).toEqual([]);
  });

  it('never gives a component a bare string to return, because only an element is translated', () => {
    const files = Object.entries(import.meta.glob<string>('../ui/**/*.tsx', { query: '?raw', import: 'default', eager: true }));
    const bare = files.flatMap(([file, code]) =>
      [...code.matchAll(/^(?:export )?function ([A-Z]\w*)[\s\S]*?^}$/gm)].flatMap(([body, name]) =>
        [...body.matchAll(/^ {2}(?: {2})?(?:if \(.*\) )?return ((?:[^<({\n][^<{\n]*\? )?['`].*);$/gm)].map((found) => `${file} ${name}: ${found[1]}`)));
    expect(files.length).toBeGreaterThan(20);
    expect(bare.filter((text) => !text.includes('`translate('))).toEqual([]);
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
    expect(['$700', '−$1,050'].map(say)).toEqual(['700 $', '−1.050 $']);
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

  it('knows the last words of the crisis, a sentence made of five', () => {
    const luck = 'This time it was the model. In 100 calls with the same clues it would be the new version 20 times, the model 70 times, the calendar 10 times.';
    expect(say(luck)).toBe('De data asta era modelul. La 100 de apeluri cu aceleași indicii ar fi versiunea nouă de 20 de ori, modelul de 70 de ori și calendarul de 10 ori.');
    const texts = Object.values(guards).flatMap(({ name }) => ['', 'That was enough this time. '].map((stopped) => `You had prepared: ${name.toLowerCase()} and alarm. ${stopped}${luck}`));
    expect(unknown(['You had prepared nothing. ' + luck, ...texts])).toEqual([]);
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

  it('knows every story of the morning at Frank’s', () => {
    const builds: FullBuild[] = (['gus', 'model'] as const).flatMap((safety) => [
      { reader: 'list', unsure: 'gus', safety } as const,
      ...(['guess', 'ask', 'gus'] as const).map((unsure) => ({ reader: 'model', unsure, safety }) as const),
    ]);
    const texts = PROBLEMS.flatMap((problem) => {
      const { trips, tests } = mornings[problem];
      const { items } = sheetInfo[problem];
      const allBut = (id: string, pile: (typeof PILES)[number]) => Object.fromEntries(trips.map((trip) => [trip.id, trip.id === id ? pile : trip.about === null ? 'car' as const : problem]));
      return [
        ...trips.flatMap((trip, i) => [gusSays(problem, i), tripInfo[trip.id]!.asks, ...PILES.map((pile) => pileStory(problem, allBut(trip.id, pile)))]),
        pileStory(problem, {}),
        ...[null, ...items].flatMap((item) => [true, false].map((isOver) => sheetStory(problem, item, isOver))),
        ...NOTES.flatMap((note) => items.filter((item) => isSurprise(problem, item)).map((item) => noteText(problem, note, item))),
        ...[null, ...CLAIMS].flatMap((claim) => [[], ['dana' as const], ['pile' as const]].flatMap((proof) => [null, ...PLEDGES].flatMap((pledge) => [0, 1].flatMap((bad) => [true, false].map((signed) => frankSays(problem, { claim, proof, pledge, signed, bad })))))),
        ...builds.flatMap((build) => [
          ...[...playMorning(problem, build).map((one, i) => [one, trips[i]!] as const), ...tryOut(problem, build).map((one, i) => [one, tests[i]!] as const)].flatMap(([one, { about }]) => [readText(one, about === null), sayText(one)]),
          ...PLEDGES.flatMap((pledge) => {
            if (pledge === 'vague') return [];
            const story = proofStory(problem, build, pledge);
            return [...told(story), story.think, pledgeNote(pledge)];
          }),
        ]),
      ];
    });
    expect(unknown(texts)).toEqual([]);
    expect(say('Oil change: 1 hour on the lift. It fits.')).toBe('Schimb de ulei: 1 oră pe elevator. Încape.');
  });

  it('knows every story of the first four weeks', () => {
    const texts = [0, 1, 2].flatMap((run) => {
      const cast = castOf(run);
      const searches = [...searchesOf(cast.nora), ...testsOf(cast.nora)];
      const right = Object.fromEntries(searchesOf(cast.nora).map(({ id, kind }) => [id, kind]));
      return [
        ...searches.flatMap(({ id, kind }) => [searchInfo[id]!.text, searchInfo[id]!.typed, ...ways[kind].map(({ stop, minutes }) => `${stopNames[stop]}, ${minutes} min: ${stopSays(id, stop)}`)]),
        noraPiles(cast, {}), noraPiles(cast, right), ...searchesOf(cast.nora).map(({ id }) => noraPiles(cast, { ...right, [id]: 'else' })),
        ...SHOPS.flatMap((shop) => [
          proofText(shop, cast),
          ...(['first', 'second', 'advice', 'weekly', 'wish', 'slip', 'back', 'refund', 'odd', 'rent'] as const).map((id) => lineText(id, shop)),
          ...waresOf[shop].flatMap((ware) => [
            slipText(cast, ware).seen, slipText(cast, ware).met,
            ...testRows(shop, cast, ware, check(cast, ware, 'new').solved).flatMap(({ text, said }) => [text, said]),
            ...PRICES.flatMap((price) => SUPPORTS.flatMap((support) => {
              const offer = { ware, price, support };
              const act = (...todo: ('visit' | 'meet' | 'build' | 'test' | 'fix' | 'launch' | 'end')[]): Move[] => todo.map((one) => (one === 'end' ? { do: one } : { do: one, shop }));
              const sign: Move = { do: 'sign', shop, offer, proof: true };
              const hasty = [...act('visit', 'meet'), sign, ...act('build', 'end', 'build', 'launch')];
              const careful = [...act('visit', 'meet'), sign, ...act('build', 'end', 'build', 'test', 'fix', 'launch')];
              const firms = [hasty, careful, [...careful, ...act('end')], [...careful, ...act('end', 'end')], [...careful, ...act('end', 'end', 'end')], [...hasty, ...act('end', 'end', 'end')], act('end', 'end', 'end', 'end')].map((moves) => play(run, moves));
              return [
                ...contractOf(shop, cast, offer).flat(),
                ...[true, false].map((proof) => ownerSays(shop, cast, offer, reply(cast, shop, offer, proof))),
                ownerSays(shop, cast, offer, reply(cast, shop, offer, true, 'unsafe'), true),
                ...firms.flatMap((firm) => {
                  const story = startStory(shop, firm);
                  const end = endStory(firm, resultOf(firm));
                  return [...(story ? told(story) : []), ...told(end), end.think];
                }),
              ];
            })),
          ]),
        ]),
      ];
    });
    expect(unknown([...texts, ...WISHES.flatMap((one) => [wishNames[one], wishNote(one)])])).toEqual([]);
    expect(say('$300? For that money I want to call you whenever I like. Or we say $240.')).toBe('300 $? La banii ăștia vreau să te sun când vreau eu. Sau zicem 240 $.');
    expect(say('Nothing found. The page writes it bx 204.')).toBe('Nimic găsit. Pagina îl scrie bx 204.');
    expect(say('City Parts, 2 min: Nothing found.')).toBe('City Parts, 2 min: Nimic găsit.');
  });

  it('knows every story of the wrong part', () => {
    const texts = new Set<string>([
      ...Object.values(families).flatMap(({ pages }) => pages.map(({ name }) => name)),
      ...letters.flat().flatMap(({ page, note }) => [page, note]), ...crowd.map((text) => `“${text}”`),
    ]);
    seasons.forEach(({ known, launch, second }, run) => {
      const requests = [...known, ...launch, ...second, ...newTests];
      for (const { text, code } of requests) if (!code) texts.add(text);
      for (const version of everyVersion) {
        versionText(version).forEach((text) => texts.add(text));
        for (const [some, isSecond] of [[known, false], [known, true], [launch, false], [second, true], [newTests, true]] as const)
          for (const request of some) Object.values(stopTexts(request, version, isSecond)).forEach((text) => texts.add(text));
        for (const promise of PART_PROMISES) for (const later of everyVersion) {
          const job = playPart(run, [{ do: 'build', version }, { do: 'launch', promise }, { do: 'tests', ids: ['T1', 'T3', 'T5'] }, { do: 'build', version: later }, { do: 'open' }]);
          const { title, text, says, think } = partStory(job, endOfPart(job)!);
          [title, text, `“${says}”`, think, testsText(job, partTests(job).slice(12)) ].forEach((one) => texts.add(one));
        }
      }
    });
    expect(unknown(texts)).toEqual([]);
  });

  it('knows every story of the Friday with two phones', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null)[]) => some.forEach((text) => text && texts.add(text));
    for (const [run, facts] of fridays.entries()) {
      for (const paper of PAPERS) add(...paperText(facts, paper), ...paperText(facts, paper, true));
      // Many different afternoons, one after the other, with a hundred turns at every corner.
      for (let way = 0; way < 40; way++) {
        let phones: Phones = startPhones(run);
        let dice = way * 7 + run;
        while (phonesClock(phones) < 8) {
          const options = [...jobsFor(facts), 'watch' as const].flatMap((slot) => applyPhones(phones, { do: 'work', slot }) ?? []);
          dice = (dice * 31 + 17) % 1009;
          phones = options[dice % options.length]!;
          const now = phonesClock(phones) * HALF_HOUR;
          const today = friday(facts, phones.slots);
          add(fridayLeft(phonesClock(phones)), clock(now));
          for (const client of ['hotel', 'frank', 'nora'] as const) for (const isOpen of [true, false]) {
            const state = stateOf(client, phones, today, phonesClock(phones), 7, isOpen);
            add(state, ...jobsFor(facts).filter((job) => clientOf[job] === client).map((job) => refusal(phones, job, state, isOpen)));
          }
          for (const guest of Object.values(pickedGuests(today.guests, now))) {
            const { real, then } = replayed(facts, phones, ['easy', 'cache'], guest.number, now);
            add(guestMail(guest), guestKind(guest), ...guestStory(guest, now).map(({ what }) => what), ...againColumn(real, now), ...againColumn(then, now));
          }
        }
        for (const monday of subsets(jobsFor(facts, LASTING)).filter((jobs) => spent(jobs) <= 4)) {
          const ended = applyPhones(phones, { do: 'monday', jobs: monday });
          if (!ended) continue;
          const result = endOfPhones(ended)!;
          const { title, says } = phonesStory(result);
          add(title, `“${says}”`, savedText(facts, result), mondayText(monday), beforeText(0), beforeText(1));
          for (const row of [...dayRows(result.friday, false, phones.slots), ...dayRows(result.next, true, phones.slots)]) add(row.text, row.more);
        }
      }
    }
    expect(CLOSING).toBe(8 * HALF_HOUR);
    expect(unknown(texts)).toEqual([]);
    expect(say('104 guests got an answer.')).toBe('104 oaspeți au primit răspuns.');
    expect(say('72 wrong prices.')).toBe('72 de prețuri greșite.');
    expect(say('9 wrong prices, 1 price by hand.')).toBe('9 prețuri greșite, 1 preț cu mâna.');
    expect(say('21 guests gave up, 1 answer went out after 17:00.')).toBe('21 de oaspeți au renunțat, 1 răspuns a plecat după 17:00.');
  });

  it('knows every story of the reader for two shops', () => {
    const texts = new Set<string>();
    const add = (...some: readonly string[]) => some.forEach((text) => texts.add(text));
    twiceSeasons.forEach(({ asked, supplier }, run) => {
      add(letterText(run), ...Object.values(supplier));
      for (const shop of SHOPS) {
        add(`“${shopSays[shop]}”`, ...oldSlips(run, shop).map(({ what }) => what));
        for (const line of linesAt(run, shop, 3)) {
          const readings = [{}, { [line.about]: 'rule' as const }].map((has) => judge(shop, has, line));
          add(line.what, lineNote(line) ?? line.what, ...readings.flatMap(({ got, want, wrong }) => [readingText(got, line), readingText(want, line), whyText(startJob(run), line.about, wrong)]));
          add(...changedText(readings[0]!.got, readings[1]!.got, line));
        }
      }
      // Every week goes one of a few ways, so all versions, repairs, copies and ends come up.
      const ways: readonly (readonly [Shape, Goes, Goes])[] = [['rule', 'new', 'new'], ['rule', 'new', 'keep'], ['rule', 'new', 'repair'], ['setting', 'new', 'new'], ['both', 'keep', 'keep'], ['nora', 'keep', 'keep']];
      for (const split of [true, false]) for (const writes of [true, false]) for (const slips of [true, false]) {
        let jobs = [playTwice(run, [{ do: 'open', opening: { split, writes, slips, password: false } }])];
        for (let week = 0; week < asked.length; week++) {
          jobs = jobs.flatMap((job) => [null, ...ways].flatMap((way) => {
            const shapes = { ...(split ? {} : job.code), ...(way && { [askedSoFar(job).at(-1)!]: way[0] }) };
            const next = applyTwice(job, { do: 'week', plan: { shapes, to: { nora: way?.[1] ?? 'keep', frank: way?.[2] ?? 'keep' }, split: false } });
            return next ? [next] : [];
          }));
        }
        for (const job of jobs) {
          const { title, text, says, now, think } = twiceStory(job, endOfTwice(job)!);
          add(title, text, `“${says}”`, now, think, ...SHOPS.flatMap((shop) => [twiceVersion(job, shop), ...job.log.flatMap((log) => weekTexts(log, shop))]));
        }
      }
    });
    expect(unknown(texts)).toEqual([]);
    expect(say(readingText(judge('nora', {}, linesAt(0, 'nora', 0)[0]!).got, linesAt(0, 'nora', 0)[0]!))).toBe('4 bucăți, 1450,00 $');
    expect(needs.nora.pack).toBe(true);
  });

  it('knows every letter, slip, week and offer of the quarter with many shops', () => {
    const texts = new Set<string>();
    const add = (...some: readonly string[]) => some.forEach((text) => texts.add(text));
    const open: readonly RolloutStep[] = [{ do: 'try' }, ...SHOP_KINDS.map((kind) => ({ do: 'open', kind }) as const)];
    for (let run = 0; run < 60; run++) {
      const quarter = quarterOf(run);
      add(...rollout.letterText(quarter), rollout.newsText(quarter, 0), rollout.newsText(quarter, 3), ...rollout.knownTexts(quarter).flatMap(({ title, text }) => [title, text]));
      everyEarly(quarter).filter((_, i) => (i + run) % 4 === 0).forEach((early, i) => {
        const before = playRollout(run, open);
        const plans = everyLate(quarter.next, early).filter((_, k) => (k + i + run) % 9 === 0);
        for (const [visit, draft] of [[before, { ...NOTHING_LATER, ...early }] as const, ...plans.map((late) => [playRollout(run, [...open, { do: 'early', plan: early }, ...open]), late] as const)]) {
          const result = rolloutForecast(visit, draft);
          add(...dangersOf(result).map(rollout.dangerText), ...happenedIn(result, quarter, 1, 13).map(rollout.happenedText));
          for (const pile of rolloutPiles(visit, draft)) {
            const { shop } = rollout.shopNames[pile.wave][pile.kind];
            add(shop, rollout.moreText(pile.count), rollout.whyText(pile), rollout.startText(pile.kind, draft.setting));
            for (const { line, first, now } of pile.rows) add(line.what, rollout.writesText(first), rollout.writesText(now), rollout.storeText(line, pile.shop.counts));
            if (pile.help) add(...rollout.helpText(pile.help, pile.help === 'hand' ? undefined : result.readyIn[pile.help]));
          }
          if (visit === before) continue;
          const done = playRollout(run, [...open, { do: 'early', plan: early }, ...open, { do: 'late', plan: draft }]);
          const { title, says } = rollout.juneStory(resultOfRollout(done)!);
          add(title, `“${says}”`, rollout.mondayText(result.taken), rollout.hoursSplit(12.5, 3));
          for (const offer of ['client', 'shops', 'none'] as const) for (const size of sizesOf(done, offer)) {
            const after = afterSigning(done, { offer, size })!;
            const story = rollout.signedStory({ offer, size }, after);
            add(rollout.sizeText({ offer, size }), ...rollout.afterText({ offer, size }, after), story.title, `“${story.says}”`);
          }
        }
      });
    }
    expect(unknown(texts)).toEqual([]);
    // Nothing a player reads about hours has a long tail of decimals.
    expect([...texts].filter((text) => /\d\.\d\d/.test(text))).toEqual([]);
  });

  it('knows every answer, question and ending of Northline Freight', () => {
    const texts = new Set<string>();
    const add = (...some: readonly string[]) => some.forEach((text) => texts.add(text));
    const guess = { value: 30, sure: 70 };
    const sentence = { metric: 'share', scope: 'both', unclear: 'person' } as const;
    freight.everyNorthline.forEach((one, i) => {
      let work = freight.startWork;
      const act = (...steps: readonly freight.Step[]) => {
        for (const step of steps) {
          work = freight.apply(one, work, step);
          const seen = freight.visible(one, work);
          for (const metric of [null, ...freight.METRICS]) add(northline.ruthAsks(work, seen, { metric, plan: null }));
          add(...work.found.map((finding) => northline.findingText(finding, seen)));
          for (const { id, why } of seen.papers) add(northline.nextText(freight.requestOf(id)!, why));
          for (const { id, who, what, knew } of work.asked) add(northline.replyText(who, what, freight.requestOf(id)!, knew, seen));
          for (const run of seen.runs) for (const { id, answer, delivered } of run.each) add(northline.answerText(freight.requestOf(id)!, answer, run.rule, delivered));
          if (seen.demo) for (const count of [null, 80]) for (const answer of ['true', 'false'] as const) { const { ellen, denise, often } = northline.demoStory({ ...seen.demo, answer }, count); add(ellen, denise, often); }
        }
      };
      const id = freight.FIRST;
      const other = freight.requests[i % freight.requests.length]!.id;
      const who = freight.PEOPLE[i % 3]!;
      act({ do: 'send', leads: { payroll: 'no', property: 'no' }, evidence: i % 2 ? ['events', 'denise'] : ['threads', 'denise'], promise: sentence, guess }, { do: 'open', id: other });
      for (const what of freight.QUESTIONS) act({ do: 'ask', id: other, who, what });
      act({ do: 'ask', id, who: 'denise', what: 'show' }, { do: 'mark', id, as: 'wrong' }, { do: 'count' }, { do: 'ask', id, who: 'alan', what: 'from' }, { do: 'ask', id, who: 'alan', what: 'approve' });
      act({ do: 'run', model: freight.CANDIDATES[i % 4]!, rule: freight.RULES[i % 5]!, set: freight.requests.map((request) => request.id), guess });
      act({ do: 'held', model: 'atlas', rule: one.cause }, { do: 'demo' }, { do: 'back' });
      for (const plan of freight.everyPlan) for (const promise of [sentence, { metric: 'minutes', scope: 'tracking', unclear: 'model' } as const]) for (const show of [['count', 'access'], ['load', 'bench']] as const) {
        const done = { ...work, phase: 'end' as const, plan, show, promise };
        const end = freight.endOf(one, done)!;
        const seen = freight.visible(one, work);
        add(northline.ruthAsks({ ...work, promise, show }, seen, { metric: null, plan }), northline.ellenSays(end, plan, show, one), ...northline.lessonsOf(end, done, one), northline.costText(end), ...northline.spentOf(end).map(([, , what]) => what));
      }
    });
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d{3}/.test(text))).toEqual([]);
  });

  it('knows every message, version and ending of the construction', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null)[]) => some.forEach((text) => text && texts.add(text));
    const all = site.messages.map(({ id }) => id);
    for (const { from, text, now, want, ...rest } of Object.values(building.letters)) add(want, text, now.day, rest.day, from.split(', ')[0]!.includes('@') ? null : from.split(', ')[1]!);
    for (const one of site.messages) for (const reading of site.readings) {
      const deed = site.deedOf(reading, one);
      add(building.madeOf(one, deed, reading).note, building.verdictOf(deed, site.passes(reading, one)), ...site.GAPS.map((gap) => building.gapText(gap, reading)));
    }
    let at = 0;
    for (const dispatch of site.everyDispatch) for (const model of ['swift', 'atlas'] as const) for (const cut of site.CUTS) for (const books of site.readsChanges(cut) ? [true, false] : [false]) {
      const base = site.exampleOf(0, freight.northlineOf(at), all);
      const forms = { both: 'hybrid', narrow: 'hybrid', replies: 'rules', drafts: 'drafts', changes: 'drafts' } as const;
      const brief: site.Brief = { ...base, dispatch, model: cut === 'replies' ? null : model, form: forms[cut], room: 500, known: at % 3 ? all : base.known };
      const of = <T,>(list: readonly T[], shift: number) => list[(at + shift) % list.length]!;
      const mine = site.messagesFor(cut).filter(({ id }) => brief.known.includes(id)).map(({ id }) => id);
      const order: site.Order = { examples: mine.slice(0, 1 + (at % 3)), books, reply: of(site.RETRIES, 0), booking: of(site.RETRIES, 1), clash: of(site.CLASHES, 2), depot: of(site.DEPOTS, 0), approval: of(site.APPROVALS, 1) };
      let now = site.startSite(brief);
      const look = () => {
        const seen = site.visible(brief, now);
        add(building.ruthAsks(seen, now, { order, scope: 'all', show: [] }), building.ruthAsks(seen, now, { order, scope: 'all', show: ['green', 'lose'] }));
        for (const what of site.PROBES) add(building.probeResult(what, seen));
        for (const scope of site.SCOPES) add(...building.assumedIn(seen, now, scope));
        for (const proof of site.PROOFS) add(...building.proofText(proof, seen));
        if (seen.lose) add(building.silenceEnd(seen.lose.saved, books), building.silenceEnd(seen.lose.never, books));
        if (seen.end) add(building.markSays(seen.end, now, brief), building.ireneSays(seen.end, now), ...building.lessonsOf(seen.end, now, brief), ...building.harmsOf(seen.end, now).flatMap(({ name, text }) => [name, text]));
      };
      const act = (...steps: readonly site.Step[]) => { for (const step of steps) { now = site.apply(brief, now, step); look(); } };
      act({ do: 'cut', cut }, { do: 'build', order }, { do: 'build', order: { ...order, clash: of(site.CLASHES, 3) } }, { do: 'lose' }, { do: 'split' }, { do: 'back' }, ...site.PROBES.map((what) => ({ do: 'probe', what }) as const));
      const ready = now;
      for (const scope of site.SCOPES) for (const show of [['green', 'document'], ['lose', 'back']] as const) { now = ready; act({ do: 'tell', scope, show, guess: { value: 10, sure: 70 } }); }
      at++;
    }
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d{3}/.test(text))).toEqual([]);
  });

  it('knows every count, day and ending of the pilot', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null)[]) => some.forEach((text) => text && texts.add(text));
    const follow = pilots.cases.map(({ id }) => ({ do: 'follow', id }) as const);
    const changes = subsets(pilots.CHANGES);
    for (let run = 0; run < 256; run++) {
      const pilot = { ...pilots.pilotOf(run), room: 500 };
      let work = pilots.startWork(pilot);
      const act = (...steps: readonly pilots.Step[]) => {
        for (const step of steps) {
          work = pilots.apply(pilot, work, step);
          const seen = pilots.visible(run, pilot, work);
          for (const page of ['look', 'work', 'day', 'tell'] as const) add(handover.ruthAsks(seen, work, page));
          for (const what of pilots.COUNTS) add(handover.countedText(what, seen));
          if (seen.asks !== null) add(handover.asksText(seen.asks));
          if (seen.lead !== null) add(handover.leadText(seen.lead));
          for (const { way, past } of seen.days) for (const { trouble, who, left } of past) if (who !== 'you') add(...handover.dealtText(trouble, who, left, way.changes.includes('owner')));
        }
      };
      const day = [{ do: 'day', scale: run % 2 ? 'keep' : 'widen' }, { do: 'watch' }, { do: run % 3 ? 'watch' : 'help' }, { do: 'watch' }] as const;
      if (run % 5) act(...follow, { do: 'both' }, ...pilots.COUNTS.map((what) => ({ do: 'count', what }) as const), ...day);
      act(...changes[(run * 37) % changes.length]!.map((what) => ({ do: 'change', what }) as const), ...(run % 5 ? day : []));
      const ready = work;
      for (const scale of pilots.SCALES) {
        work = ready;
        act({ do: 'tell', scale, guess: { value: 10, sure: 70 } });
        const end = pilots.endOf(pilot, work)!;
        add(handover.markSays(end, scale), handover.deniseSays(end, scale), ...handover.lessonsOf(end, work, pilot), ...handover.paidIn(end).map(({ name }) => name));
      }
    }
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d{2}/.test(text))).toEqual([]);
  });

  it('knows every answer, count and ending at Brightwater', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null)[]) => some.forEach((text) => text && texts.add(text));
    const openings = ['call', 'paid', 'no'] as const;
    for (let run = 0; run < 512; run++) {
      const at = <T,>(list: readonly T[], shift: number) => list[Math.floor(run / shift) % list.length]!;
      const own = homes.clientOf(run, { opening: at(openings, 1) });
      const piece = at(homes.PIECES, 1);
      const client = { ...own, room: 500, piece, doubles: run % 2 === 1 && piece !== 'replies', word: { saves: run % 3 === 0, alone: run % 5 === 0 }, offer: 5 };
      add(...folder.markSays(client.word));
      let work = homes.startWork(client);
      const act = (...steps: readonly homes.Step[]) => {
        for (const step of steps) {
          work = homes.apply(client, work, step);
          const seen = homes.visible(client, work);
          for (const page of ['look', 'find', 'rule', 'visit', 'tell'] as const) add(folder.ruthAsks(seen, work, page));
          for (const { what, count } of seen.counts) if (count !== null) add(folder.countedText(what, count));
          for (const { answer, asked } of seen.messages) {
            add(folder.whyText(answer), folder.saysText(answer), ...answer.found.map((one) => folder.fateOf(one, answer, work.plan.rule)));
            for (const { paper, holds } of asked) add(folder.joanSays(holds, paper), ...(holds === 'decides' ? (['landlord', 'tenant', null] as const).map((payer) => folder.besideText(answer, paper, payer)) : []));
          }
          if (seen.register) add(folder.registerText(seen.register.late));
          if (seen.luis) add(folder.luisText(seen.luis.minutes), folder.graveText(seen.luis.grave));
        }
      };
      const rule: homes.Rule = { home: at(homes.HOMES, 1), date: run % 2 === 0, signed: run % 4 < 2, gone: run % 8 < 4, hand: run % 16 < 8, empty: at(homes.EMPTIES, 3), meaning: client.opening === 'no' || run % 5 < 2, clause: run % 7 < 3, answers: run % 9 ? 'program' : 'file' };
      if (run % 3) act({ do: 'open', id: homes.papers[run % homes.papers.length]!.id }, ...homes.known.slice(0, 4).flatMap(({ id }) => [{ do: 'ask', id, paper: homes.papers[run % homes.papers.length]!.id } as const, { do: 'ask', id, paper: null } as const]), ...homes.COUNTS.map((what) => ({ do: 'count', what }) as const), { do: 'compare' }, { do: 'sit' });
      if (client.opening === 'paid') act(...homes.COUNTS.map((what) => ({ do: 'count', what }) as const));
      act({ do: 'plan', plan: { rule, visit: at(homes.VISITS, 4) } }, { do: 'support', what: at(homes.SUPPORTS, 2) });
      const refused = homes.refusedBy(client, work);
      act({ do: 'tell', show: refused[run % Math.max(1, refused.length)] ?? null, guess: { value: 20, sure: 70 } });
      const end = homes.endOf(client, work)!;
      add(folder.karenSays(end.net), folder.joanEnds(end, work), folder.shownText(end.shown), ...folder.lessonsOf(end, work, client), ...folder.lostIn(end).map(({ name }) => name));
      for (const one of homes.messages) add(folder.sentText(one, work.plan.visit, client.piece));
    }
    // A note and its hours, as the buttons show them.
    for (const { any, use, joan } of [{ ...folder.ruleInfo.home, ...folder.ruleInfo.empty }]) for (const [, note] of [any, use, joan]) add(`${note} 2 h`, `${note} 4 h back`);
    for (const [, note] of [...Object.values(folder.visitInfo), ...Object.values(folder.supportInfo)]) add(`${note} 3 h`, `${note} 3 h back`);
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d{2}/.test(text))).toEqual([]);
  });

  it('knows every hour, trial and ending at Redwood Print', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null)[]) => some.forEach((text) => text && texts.add(text));
    for (let run = 0; run < shop.everySituation.length; run++) {
      const client = shop.clientOf(run);
      const day = shop.yesterdayOf(client);
      for (const asked of [['plan', 'lost', 'habit'], ['floor', 'greg', 'paula']] as const) {
        let work = shop.play(client, [...day.open.map((id) => ({ do: 'open', id }) as const), { do: 'draw', sketch: shop.truthOf(client) }]);
        for (const who of asked) work = shop.apply(client, work, { do: 'ask', who });
        for (const parts of shop.everyPlan) {
          const seen = shop.visible(client, work, parts);
          add(...seen.asked.filter(({ done }) => done).map(({ who, shows }) => print.answerText(who, shows, seen.left)), print.minutesText(seen.wait), print.planText(parts), ...seen.assumed.map((one) => print.assumedText(one, parts)));
          for (const one of seen.requests) add(...print.eventsOf(one).flat());
          if (seen.trial) add(print.paulaTries(seen.plain!, seen.trial, parts), print.behindText(seen.trial.behind), ...seen.trial.sent.map(print.clockText));
          const end = shop.endOf(client, shop.apply(client, work, { do: 'propose', parts, guess: { value: 500, sure: 70 }, open: seen.assumed[0]!, proof: day.open[0]! }))!;
          expect(print.lessonsOf(end, parts).length, `${run} ${parts}`).toBeGreaterThan(0);
          add(print.moneyText(end.gain), print.paulaEnds(end, parts), ...print.weekRows(end).flat(), ...print.factsOf(end).map(([, text]) => text), ...print.lessonsOf(end, parts), print.heldText(end.held === true));
        }
      }
    }
    for (const idea of shop.IDEAS) add(print.priceText(idea));
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d{2}/.test(text))).toEqual([]);
  });

  it('knows every claim, version and first month at Summit Home Warranty', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null | undefined)[]) => some.forEach((text) => text && texts.add(text));
    for (let run = 0; run < summit.RUNS; run += 5) {
      const client = summit.clientOf(run);
      for (const version of [summit.TODAY, ...summit.everyVersion.filter((_, i) => i % 7 === run % 7)]) {
        const work = summit.play([{ do: 'log' }, { do: 'visit', who: 'linda' }, ...Array.from({ length: summit.CLAIMS }, (_, id) => ({ do: 'open', id }) as const), { do: 'build', version }]);
        const seen = summit.visible(client, work);
        add(warranty.sameText(seen.same), ...warranty.versionText(work.version));
        for (const { id, open: claim } of seen.claims) {
          const { what, say, amount } = warranty.customerOf(run, id);
          add(what, say, warranty.reasonText(claim!.claim), warranty.cutText(claim!.pages));
          for (const outcome of [claim!.now, claim!.before]) {
            add(warranty.decisionText(claim!.claim, amount, outcome.wrong), outcome.wrong && warranty.wrongText[outcome.wrong]);
            for (const { part } of outcome.stops) add(warranty.saidText(part, claim!, outcome, amount));
          }
        }
        for (const share of summit.SHARES) for (const back of summit.BACK) for (const looked of [true, false]) {
          const end = summit.endOf(client, summit.apply(looked ? work : { ...work, log: false, visits: [] }, { do: 'release', share, back, guess: 70 }))!;
          expect(warranty.lessonsOf(end, work.version).length, `${run}`).toBeGreaterThan(0);
          add(warranty.headText(end, work.version), warranty.karenEnds(end, work.version), ...warranty.monthRows(end, work.version).flat(), warranty.gapsText(end), ...warranty.lessonsOf(end, work.version), ...warranty.decidingOf(end));
        }
      }
    }
    for (const field of summit.FIELDS) for (const hands of ['uses', 'passes'] as const) add(warranty.handsText(field, hands));
    for (const info of warranty.INFOS) for (const part of Object.keys(warranty.partInfo) as warranty.Tile[]) for (const folder of [true, false]) add(warranty.touchText(part, info, folder, summit.FIELDS));
    add(warranty.saidText('lookup', { claim: {} } as never, {} as never, 0));
    for (const one of ['over', 'done', 'unknown', 'log', 'time', 'guess'] as const) for (const doing of ['build', 'open'] as const) add(warranty.refusalText(one, doing));
    for (const all of [...Object.values(warranty.howInfo), ...Object.values(warranty.checkInfo), warranty.routeInfo]) add(`${all[1]} Already built.`, `${all[1]} 4 h`);
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d{3}/.test(text))).toEqual([]);
  });

  it('knows every payment, rule and table at Keystone Supply', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null | undefined)[]) => some.forEach((text) => text && texts.add(text));
    for (let run = 0; run < keystone.RUNS; run += 5) {
      const client = keystone.clientOf(run);
      const all = keystone.visible(client, { ...keystone.startWork, opened: client.payments.map(({ id }) => id), visited: true });
      add(supply.doorText(all.door!));
      for (const payment of all.payments) {
        const followed = { ...payment, ...payment.origins! };
        const chains = supply.chainsOf(run, followed);
        add(...supply.flagsOf(payment), supply.lastMonth(run, payment), supply.beginningsText(chains), supply.supplierOf(run, payment.id).what);
        for (const { steps, source } of chains) {
          const { name, says, by } = supply.sourceOf(run, source, followed);
          add(...steps.flat(), name, ...says, `Written by ${by}`);
        }
        if (payment.stopped) add(supply.stopNote(run, all.payments, payment.id));
      }
      for (const rule of keystone.everyRule.filter((_, i) => i % 5 === run % 5 || !i)) {
        const work = keystone.apply(keystone.startWork, { do: 'build', rule });
        const { payments } = keystone.visible(client, { ...work, rule });
        for (const payment of payments) {
          for (const { name, does, says } of supply.looksOf(run, payment, rule, payment.outcome.asks)) add(name, does, says);
          add(supply.resultText(payment.outcome));
        }
        add(...supply.ruleText(rule));
        const ended = { ...work, rule, guess: 70 } as const;
        const end = keystone.endOf(client, ended)!;
        expect(supply.lessonsOf(client, ended, end).length, `${run}`).toBeGreaterThan(0);
        expect(!!supply.openedByCurtis(client, ended, end), `${run}`).toBe(!end.signed);
        add(supply.headText(end), supply.marciaEnds(client, ended, end), supply.curtisEnds(end), supply.openedByCurtis(client, ended, end)?.text, ...supply.lessonsOf(client, ended, end));
      }
    }
    for (const built of [[], ['scan'], ['slip'], keystone.PIECES] as const) for (const [info, ids] of [[supply.whoInfo, keystone.WHO], [supply.goodsInfo, keystone.GOODS], [supply.accountInfo, keystone.ACCOUNTS]] as const) {
      for (const id of ids) add(`${(info as Record<string, readonly [string, string]>)[id]![1]} ${supply.pickPrice(built, id)}`);
      add(`${supply.smallInfo[1]} ${supply.pickPrice(built, 'small')}`);
    }
    for (const one of ['over', 'done', 'unknown', 'time', 'guess'] as const) for (const doing of ['build', 'open'] as const) add(supply.refusalText(one, doing));
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d/.test(text))).toEqual([]);
  });

  it('knows every step, stop and ending at Bluebird Travel', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null | undefined)[]) => some.forEach((text) => text && texts.add(text));
    const { ACTS, COUNT, FACTS, FATES } = bluebird;
    const sets: readonly bluebird.Promises[] = [bluebird.NONE, { ...bluebird.NONE, told: true }, { ...bluebird.NONE, bed: 1, yes: true }, { seat: true, bed: 2, told: true, yes: false }, { seat: true, bed: 2, told: true, yes: true }];
    for (let run = 0; run < bluebird.RUNS; run += 6) {
      const firm = bluebird.firmOf(run);
      const { situation } = firm;
      add(travel.contractText[situation.contract], ...travel.priceTexts(situation), ...FACTS.map((fact) => travel.factInfo[fact].real(situation.truth[fact])));
      for (const [i, promises] of sets.entries()) {
        const trouble = (['none', 'room', 'seat'] as const)[(run + i) % 3]!;
        const looked = i % 2 ? FACTS.slice(0, 3) : [];
        const open: bluebird.Work = { ...bluebird.startWork(firm), promises: bluebird.withContract(situation, promises), looked };
        const seen = bluebird.visible(firm, open, trouble);
        for (const { id, ...rest } of seen.travelers) {
          add(travel.nameOf(id), ...travel.travelerTexts({ id, ...rest }));
          const { moves, close, undone, state } = seen.trips[id]!;
          add(travel.closeText(close), undone.length ? travel.undoneText(undone) : null);
          for (const one of [bluebird.START, ...moves.map((move) => move.state), state]) add(travel.seatText(one), travel.roomText(one), travel.mindText(one), travel.eveningText({ id, ...rest }, one));
        }
        const done: bluebird.Work = { ...open, end: { ray: i % 2 ? [0, 3] : [], expect: { moved: 80, worse: 5 } } };
        const end = bluebird.endOf(firm, done)!;
        const lessons = travel.lessonsOf(firm, done, end);
        expect(lessons.length, `${run}`).toBeGreaterThan(0);
        add(travel.headText(end), travel.paulaEnds(end), ...lessons, ...end.harms.map(travel.harmText));
      }
    }
    for (const act of ACTS) add(travel.actNames[act]);
    for (const fate of FATES) add(travel.fateNames[fate]);
    for (const { paper, asks } of Object.values(travel.factInfo)) add(paper, asks);
    for (const id of bluebird.PROMISES) add(travel.promiseLong[id], travel.promiseShort[id]);
    for (const one of ['over', 'done', 'unknown', 'time', 'contract', 'first'] as const) add(travel.refusalText(one));
    expect(travel.travelerNames).toHaveLength(COUNT);
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d|-\d/.test(text))).toEqual([]);
  });

  it('knows every question, gap and ending at Harbor Appliances', () => {
    const texts = new Set<string>();
    const add = (...some: readonly string[]) => some.forEach((text) => texts.add(text));
    const { DRAWS, FACTS, KINDS } = harbor;
    for (let run = 0; run < harbor.RUNS; run++) {
      const firm = harbor.firmOf(run), seen = harbor.seenOf(firm, FACTS), half = harbor.EVERYBODY.has.map((_, team) => { const keeps = harbor.lots(firm, team); return run % 2 ? [keeps, keeps] : [keeps.map(() => true), keeps.map(() => false)]; }), rota = { ...harbor.EVERYBODY, has: half };
      add(...FACTS.map((fact) => repairs.foundText(fact, seen)), repairs.lettersText(firm.letters));
      const result = harbor.fortnight(firm, rota);
      add(repairs.lostText(result.lost), repairs.copiedText(result.claims.copied));
      for (const asked of [[], FACTS]) for (const kind of KINDS) {
        const limits = harbor.limitsOf(harbor.seenOf(firm, asked), rota, kind);
        add(repairs.gapText(result[kind].gap), repairs.chanceText(limits), repairs.addedText(limits), repairs.missingText(limits), repairs.rangeText(harbor.reading(limits, result[kind].gap)));
      }
      if (run % 10) continue;
      for (const say of harbor.VERDICTS) {
        const work = harbor.play(firm, [{ kind: 'run', rota, tilt: 'none' }, { kind: 'send', say: { parts: say, claims: 'open' }, choice: { keep: { parts: run % 20 === 0, claims: false }, clean: false } }]), end = harbor.endOf(firm, work)!;
        add(repairs.headText(end), repairs.danaEnds(end, work), ...repairs.lessonsOf(end), ...KINDS.map((kind) => repairs.tellsText(end.tells[kind])), ...repairs.sentenceNames[repairs.worstSentence(end)]);
      }
    }
    add(repairs.gapText(0), repairs.lostText(0), repairs.lostText(-12), ...FACTS.flatMap((fact) => [repairs.factInfo[fact].who, repairs.factInfo[fact].asks, repairs.elsewhereText(fact)]));
    for (const refusal of ['over', 'again', 'time', 'side', 'first', 'nothing'] as const) add(repairs.refusalText(refusal));
    expect(DRAWS, 'the texts say 40').toBe(40);
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|Infinity|--|\d\.\d\d/.test(text))).toEqual([]);
  });

  it('knows every proposal, finding and ending at Cedar Basin', () => {
    const texts = new Set<string>();
    const add = (...some: readonly string[]) => some.forEach((text) => texts.add(text));
    const { ASKS, FIELDS, SLIPS, TODAY } = cedar, every = <T,>(yes: T) => ({ meter: yes, paid: yes, merged: yes, note: yes, letter: yes });
    for (let run = 0; run < cedar.RUNS; run++) {
      const firm = cedar.firmOf(run), seen = cedar.seenOf(firm, ASKS), { first, second } = cedar.tensOf(firm);
      for (const c of [...first, ...second]) add(power.agentText(c), power.paperText(c), ...cedar.faceOf({ typed: every(true) }, { ...TODAY, checks: SLIPS }, c).stops.map(({ slip, fact }) => power.flagText(slip, fact)), ...FIELDS.filter((field) => field !== 'meter' && field !== 'lives').map((field) => power.valueText(field, c)));
      add(power.openedText(seen), power.goodText(seen), power.lateText(firm.late), ...power.looksOf(seen).map(([name]) => name));
      const plans: readonly cedar.Plan[] = [TODAY, { on: ['lives', 'whose'], checks: SLIPS, all: true }, { on: ['paidfor'], checks: ['paid', 'letter'], all: false }, { on: ['note', 'letter'], checks: [], all: true }];
      const plan = plans[run % 4]!, seats = cedar.arriving(firm, plan).map((): cedar.Step => ({ kind: 'say', said: 'approve' }));
      const work = cedar.play(firm, [...first.map((): cedar.Step => ({ kind: 'say', said: 'approve' })), { kind: 'sit', plan }, ...seats, { kind: 'send', stops: every(cedar.PROMISES[run % 3]!) }]), end = cedar.endOf(firm, work)!;
      add(power.headText(end), power.monicaText(end), power.bestText(end), power.unreadText(end.week.unread, firm.late), power.stoppedText(end), ...power.lessonsOf(end), ...SLIPS.map((slip) => power.kindText(firm, plan, end, slip)), ...[...end.first, ...end.second].map(power.sawText));
    }
    for (const n of [0, 1, 2, 21]) add(power.outText(n), power.openText(n), power.knownText(n), power.blockedText(n));
    for (const yes of [true, false]) for (const slip of SLIPS) add(power.looksText(slip, yes), power.settleText([yes, true]));
    for (const refusal of ['over', 'again', 'time', 'first', 'later', 'places', 'nothing'] as const) add(power.refusalText(refusal));
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|null|Infinity|\d\.\d/.test(text))).toEqual([]);
  });

  it('knows every deed, request and ending at Fairview Title', () => {
    const texts = new Set<string>();
    const add = (...some: readonly string[]) => some.forEach((text) => texts.add(text));
    const { SCANNERS, TIMES, TRAITS } = fairview, backs = ['pencil', 'ink', 'nothing'] as const, fronts = ['typed', 'hand'] as const, letters = ['all', 'known', 'share'] as const;
    for (let run = 0; run < fairview.RUNS; run++) {
      const town = fairview.townOf(run), [first] = town.found;
      for (const [i, back] of backs.entries()) for (const scanner of SCANNERS) {
        const time = (run + scanner * 3) % 8, want: fairview.Want = { scanner, time, back, front: fronts[run % 2]! }, deed = fairview.deedOf(town, want, 2);
        add(title.askText(want), title.wantText(want), title.whenText(want), ...TRAITS.map((trait) => title.valueText(want, trait)), title.differText(fairview.differ(want, first), deed.no), title.frontText(deed), title.signedText(deed.year), title.clauseText(deed.lot), title.answerText(deed));
        const causes = ['side', 'blank', 'reader', 'unsure'] as const;
        for (const cause of causes) {
          const asked = [want, { ...first, back }], kept = [[], [0, 1], [3, 4, 11, 12, 19, 20]][i]!;
          const work = fairview.play([{ kind: 'place', place: (['reader', 'scan', 'paper', 'unsure'] as const)[run % 4]! }, ...asked.map((one) => ({ kind: 'ask', want: one }) as const), ...[0, 1, 2, 3].slice(run % 5).flatMap((at) => (['back', 'scan'] as const).map((side) => ({ kind: 'look', deed: at, side }) as const)), { kind: 'say', cause, kept, letter: letters[i]! }]);
          const end = fairview.endOf(town, work)!;
          add(title.headText(end), title.letterText(letters[i]!, end), title.settingText(town.truth), title.singleText(end.single, 2), title.turnText({ then: want, now: first }), title.turnText({ then: want, now: want }), ...title.toldOf(end, work.place!, first.scanner), ...title.cratesText(end, 5));
          if (end.result.idle) add(title.idleText(end.result.idle, end.result.idle * 2));
        }
      }
    }
    for (const trips of [1, 2, 4]) add(title.tripsText(trips));
    add(...title.timeNames, ...TIMES.map((time) => title.rangeText({ from: 0, to: time })), ...[title.placeNames, title.causeNames, title.letterNames, title.refusalTexts, title.backNames, title.frontNames].flatMap((names) => Object.values<string>(names)));
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|null|\d\.\d/.test(text))).toEqual([]);
    expect(find('Scanner 2, Tue afternoon').text).toBe('Scanerul 2, marți după-amiaza');
  });

  it('knows every answer, rule and ending at Westbridge Furniture', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null | undefined)[]) => some.forEach((text) => text && texts.add(text));
    const { TOPICS, RULES_FOR, KINDS, VERSIONS } = westbridge;
    for (const topic of TOPICS) {
      const { name, asks, costs } = furniture.topicInfo[topic];
      add(name, asks, costs, `Promised wrongly: ${name}`);
      for (const when of RULES_FOR) add(furniture.ruleName(topic, when), furniture.owenText(topic, when));
      for (const outcome of ['well', 'badly', 'luck', 'nobody'] as const) for (const sent of ['yes', 'no'] as const) for (const id of [0, 1, 5]) add(furniture.endedText(topic, { id, sent }, outcome), furniture.wordsText(topic, sent, id));
    }
    for (let run = 0; run < westbridge.RUNS; run += 7) {
      const client = westbridge.clientOf(run);
      const standards: readonly westbridge.Standard[] = [{}, client.situation.truth, { new: 'either', money: 'either', late: 'either', day: 'either' }, { new: 'always', day: 'always' }, { money: 'cheap', late: 'mark', day: 'never' }];
      for (const one of client.old) {
        add(furniture.kindNames[one.kind], furniture.messageText(one), ...furniture.factsOf(one), furniture.itemNames[one.item]);
        for (const topic of TOPICS) add(`${furniture.dollars(one.price)}, ${furniture.markName(topic, one)}`);
        for (const version of VERSIONS) add(...furniture.phrasesOf(one, westbridge.answerOf(client, version, 'old', one.id)).map(({ text }) => text));
      }
      for (const [i, standard] of standards.entries()) {
        const version = VERSIONS[(run + i) % 3]!;
        for (const people of [[], [KINDS[(run + i) % 4]!], KINDS]) {
          const steps: westbridge.Step[] = [...[0, 3, 9].map((id) => ({ do: 'open', id }) as const), ...TOPICS.filter((topic) => standard[topic]).map((topic) => ({ do: 'rule', topic, when: standard[topic]! }) as const), { do: 'fresh' }, { do: 'start', plan: { version, people }, expect: 80 }];
          const work = westbridge.play(steps);
          const end = westbridge.endOf(client, work)!;
          const lessons = furniture.lessonsOf(client, work, end);
          expect(lessons.length, `${run}`).toBeGreaterThan(0);
          const seen = westbridge.visible(client, work);
          add(furniture.headText(end), furniture.lorettaEnds(end), ...lessons, ...KINDS.map((kind) => `Version ${version}: ${furniture.kindScore(seen, version, kind)}`));
        }
      }
    }
    for (const version of VERSIONS) add(furniture.versionInfo[version], `Version ${version}`, `What version ${version} answered`);
    for (const state of ['right', 'wrong']) for (const says of ['', ', says the same', ', says the opposite']) add(`Case 7, ${state}${says}`);
    add(...Object.values(furniture.plainText), ...Object.values(furniture.outcomeNames));
    for (const one of ['over', 'done', 'unknown', 'time', 'locked', 'first'] as const) for (const doing of ['open', 'owen'] as const) add(furniture.refusalText(one, doing));
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN|\d\.\d/.test(text))).toEqual([]);
  });

  it('knows every paper, report and offer of the career', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | null | undefined)[]) => some.forEach((text) => text && texts.add(text));
    for (const kind of months.KINDS) for (let face = 0; face < 6; face++) for (const id of [0, 1, 11, 25, 302]) {
      const firm = { id, kind, face };
      const trade = firms.tradeOf(firm);
      add(trade.is, trade.asks, trade.one);
      for (const fact of months.FACTS) for (const value of [true, false]) {
        const paper = firms.paperOf(firm, fact, value);
        if (paper.kind === 'final') add(paper.text);
        else for (const row of paper.rows) add(...(typeof row === 'string' ? [row] : 'says' in row ? [row.says, row.was] : 'day' in row ? [row.day] : [row.came.day, row.begun.day]));
      }
    }
    for (const kind of months.KINDS) for (const scope of months.SCOPES) { const [name, note] = firms.scopeOf(kind, scope); add(name, note, `Taken. ${name}`, `${note}. 44 h`, `${note}. 30 h more`); }
    for (const scope of months.SCOPES) for (const fact of months.FACTS) add(firms.blameText(fact, scope), firms.missedNames[fact], ...firms.factNames[fact]);
    add(firms.blameText('way', 'all'), firms.missedNames.way);
    for (const one of ['gone', 'done', 'hours', 'offer', 'needless', 'used'] as const) add(firms.refusalText(one));
    for (const way of [0, 1, 2, 3] as const) add(...firms.wayText(way));
    for (const all of [...Object.values(firms.keepInfo), ...Object.values(firms.baseInfo), firms.checkInfo, ...firms.careerTerms]) add(...all);
    for (const reads of [true, false, null]) add(firms.scoreText(reads));
    for (const kind of months.KINDS) add(firms.pieceName({ kind, id: 3 }));
    for (const keep of months.KEEPS) for (const stands of [true, false]) for (const busy of [true, false]) for (const saved of [null, 900]) for (const stopped of [null, 4]) for (const keeper of [true, false]) add(firms.stateText({ keep, stands, busy, saved, stopped, keeper }));
    add(firms.guaranteeText, firms.priceText, firms.hoursNote, firms.lookNote, `Teaching a program a new way: ${firms.adaptNote}.`, 'Month 12');
    expect(unknown(texts)).toEqual([]);
    expect([...texts].filter((text) => /undefined|NaN/.test(text))).toEqual([]);
  });

  it('knows every sentence and every story of the clinic with closed doors', () => {
    const texts = new Set<string>();
    const add = (...some: readonly (string | undefined)[]) => some.forEach((text) => text && texts.add(text));
    for (const season of everyClinic) add(...doors.clinicTexts(season));
    for (let run = 0; run < 40; run++) {
      const season = vetSeason(run);
      const clinic = vetClinic(season);
      for (const [i, plan] of everyDoors.entries()) {
        for (const { kind, count, claims, animal } of pilesOf(clinic)) {
          const { file, claim, reply } = trace(plan, animal);
          add(doors.fromText(kind), doors.pileText(count, claims), doors.who[kind].title, doors.claimNote(plan, season, animal.claim, kind), doors.replyNote(plan, reply, animal.mail !== undefined));
          for (const one of [...file, ...(claim ?? []), ...(reply ?? [])]) add(doors.sentenceText(kind, one), ...doors.wayTexts(wayOf(plan, animal, nameOf(one)), kind));
          add(...asksOf(plan, animal, trace(plan, animal)).map((ask) => doors.askText(ask, kind)));
        }
        const offer = offerOfDoors(plan, clinic);
        if (offer.obstacle) add(doors.obstacleText(offer.obstacle, offer, season));
        // One plan in five is played to its end, and another one in every clinic.
        if (offer.obstacle || (i + run) % 5) continue;
        const ending = endOfDoors(playDoors(run, [{ do: 'sign', plan }]))!;
        const { title, says, hindsight } = doors.doorsStory(ending);
        add(title, `“${says}”`, hindsight, ...doors.weekTexts(ending).flatMap((one) => [one.title, one.text]));
      }
      for (const signed of ['refused', everyDoors[0]!] as const) {
        const { kind, sentence } = wantedOf(run, signed);
        add(doors.wantedText(kind), doors.sentenceText(kind, sentence));
      }
      const { title, says, hindsight } = doors.doorsStory(endOfDoors(playDoors(run, [{ do: 'refuse' }]))!);
      add(title, `“${says}”`, hindsight);
    }
    for (let all = 0; all <= 11; all++) for (let left = 0; left <= all; left++) add(doors.followedText({ all, left }));
    expect(DOOR_PROMISES.map((promise) => doors.promiseNames[promise]).filter((text) => !find(text).known)).toEqual([]);
    expect(unknown(texts)).toEqual([]);
  });

  it('knows every story of the evening with five changes', () => {
    const texts = new Set<string>([0, 1, 2, 3].map(timeLeft));
    const add = (...some: readonly (string | undefined)[]) => some.forEach((text) => text && texts.add(text));
    for (let run = 0; run < 150; run++) {
      const evening = eveningOf(run);
      // Looking for the best release takes long, and it is the same for the whole evening.
      const best = outcomeOfChange(evening, bestRelease(evening)).total;
      add(tomorrowText(dayCounts(evening)), ...CHANGES.map((change) => triedText(evening, change)));
      for (const release of everyRelease) {
        for (const tests of [[], ['move', 'double']] as const) {
          const box = boxCounts(evening, tests);
          add(...(['question', 'move', 'double'] as const).map((kind) => boxText(kind, box[kind])));
          for (const row of rowsOf(replayedChange(evening, { release, tests }).handled)) {
            const { name, reply, who, book } = rowText(row);
            const mail = mailText(row.all[0]!);
            add(name, reply, who, book, ...mail.mail, mail.reply, mail.note, mail.who, mail.book);
          }
        }
        const ending = { outcome: outcomeOfChange(evening, release), free: 0, earned: 0, best };
        const { title, who, says } = eveningStory(evening, release, ending);
        add(title, who, `“${says}”`, hindsight(ending), `In tonight: ${numbers(release)}`, ...happenedTexts(evening, release, ending).flatMap((one) => [one.title, one.text]));
        for (const checks of [[], [{ do: 'retry' }, { do: 'replay', release }], [{ do: 'read', change: 'prepare' }, { do: 'test', kind: 'move' }, { do: 'replay', release }]] as const) {
          const checked = playChange(run, [...checks, { do: 'sign', release }]);
          for (const missing of [['move'], ['double'], ['move', 'double']] as const) add(...release.flatMap((change) => reasonTexts(reasonsFor(checked, release, change), missing)));
        }
      }
    }
    expect(unknown([...texts].filter((text) => text !== 'In tonight: '))).toEqual([]);
    // Older and wider keys know these words too, but not the sentence.
    expect(['No time left', '1 h 30 min left', '5 easy questions', 'Old messages', 'New model 87 right, old model 84'].map(say)).toEqual(
      ['nu mai ai timp', 'mai ai 1 h 30 min', '5 întrebări ușoare', 'Mesaje vechi', 'Modelul nou 87 corecte, cel vechi 84']);
    expect(say(tomorrowText({ question: 24, double: 6, move: 10 }))).toBe('24 de întrebări ușoare, 6 mailuri cu două întrebări, 10 oaspeți care mută o rezervare.');
  });

  it('knows every story of the holiday', () => {
    const firm = play(0, exampleMoves);
    const some: readonly (readonly Deal[])[] = [[], ['record'], ['check'], ['check', 'stop'], ['lock', 'check', 'stop', 'shop', 'pause', 'record']];
    const texts = [0, 1, 2, 3].flatMap((run) => HANDS.flatMap((clear) => HANDS.flatMap((unclear) => HANDS.flatMap((money) => some.flatMap((deals) => [true, false].flatMap((hasSam) => (['on', 'check', 'close'] as const).flatMap((last) => {
      const holiday = playHoliday(run, firm, [
        ...(hasSam ? [{ do: 'hire' } as const] : []),
        { do: 'hand', sort: 'clear', to: clear }, { do: 'hand', sort: 'unclear', to: unclear }, { do: 'hand', sort: 'money', to: money },
        ...deals.map((deal) => ({ do: 'agree', deal }) as const),
        ...(last === 'close' ? [{ do: 'close' } as const] : [{ do: 'leave' } as const, { do: 'back', first: last } as const]),
      ]);
      const { title, text, says, think } = holidayStory(holiday, endOfHoliday(holiday, firm));
      const days = awayWeek(holiday);
      return [
        title, text, `“${says}”`, think, truthText(holiday), `“${samSays(holiday, days)}”`, ...recordText(holiday, days),
        ...days.flatMap((day, i) => [dayText(day), guestText(days, i) ?? title]),
      ];
    })))))));
    const names = SHOPS.flatMap((shop) => [
      ...Object.values(sortInfo[shop]).flatMap(({ name, note }) => [name, note]),
      ...Object.values(signs).flatMap(({ name, text }) => [name, `${name} on the wall`, text[shop]]),
    ]);
    expect(unknown([...new Set([...texts, ...names, ...Object.values(dealInfo).flatMap(({ name, note }) => [name, note])])])).toEqual([]);
    expect(say('3 wrong, and they looked fine. 5 wait on your desk.')).toBe('3 greșite, și păreau în regulă. 5 așteaptă pe biroul tău.');
  });

  it('knows every story of week 5', () => {
    const act = (shop: Shop, ware: Offer5['ware'], support: Offer5['support']): Move[] => [
      { do: 'visit', shop }, { do: 'meet', shop }, { do: 'sign', shop, offer: { ware, support, price: 'normal' }, proof: true },
      { do: 'build', shop }, { do: 'end' }, { do: 'build', shop }, { do: 'test', shop }, { do: 'fix', shop }, { do: 'launch', shop }, { do: 'end' }, { do: 'end' }, { do: 'end' },
    ];
    const firms = [0, 1, 2].flatMap((run) => SHOPS.flatMap((shop) => waresOf[shop].flatMap((ware) => (['hour', 'open'] as const).map((support) => play(run, act(shop, ware, support))))))
      .filter((firm) => callers(firm).length > 0);
    expect(new Set(firms.map((firm) => callers(firm)[0]))).toEqual(new Set(SHOPS));
    const strict = { quick: 4, wrong: 4, checking: 60 };
    const texts = firms.flatMap((firm) => REASONS.flatMap((_, run) => {
      const call = ring(run, firm);
      const { shop, cause } = call;
      const again = playCall(run, firm, [{ do: 'pilot', rule: strict }, { do: 'take', fix: 'model' }]);
      const pilots = [call, again, ...FIXES.flatMap((fix) => {
        const back: Step[] = flaws[fix] === null ? [] : [{ do: 'send', fix, line: flaws[fix] }];
        return [[], back].map((steps) => playCall(run, firm, [...steps, { do: 'take', fix }, { do: 'pilot', rule: strict }]));
      })];
      const ends = pilots.flatMap((one) => (['start', 'off'] as const).flatMap((last) => {
        const end = applyStep(one, { do: last });
        return end ? [{ end, result: endOfCall(end, firm) }] : [];
      }));
      return [
        newThing[shop][cause],
        ...LOOKS.flatMap((look) => [noteFrom(call, firm, look), viewText(call, look), lookInfo[shop][look].name, lookInfo[shop][look].note]),
        viewText(call, 'call'),
        ...oldTest(call, firm).map(({ text }) => `“${text}”`),
        ...yesterday.flatMap((_one, i) => (['call', 'watch', 'compare'] as const).flatMap((view) => { const { small, text } = yesterdayCell(call, view, i); return [small, text]; })),
        ...pilots.flatMap((one) => pilotDays[0]!.flatMap((_one, i) => { const { small, text } = pilotCell(one, pilotOf(one)?.outcomes ?? null, i); return [small, text]; })),
        ...[...pilots, ...pilots.map((one) => ({ ...one, sent: [...FIXES] }))].flatMap((one) => FIXES.flatMap((fix) => [`The agent: “${agentSays(one, fix)}”`, ...linesOf(one, fix).map(({ means }) => means)])),
        ...ends.flatMap(({ end, result }) => { const { title, text, says, think } = lastStory(end, result); return [title, text, `“${says}”`, think, minutesText(result.later.saved), minutesText(result.yesterday.saved)]; }),
        ...Object.values(ruleNames(shop)), ...Object.values(bubbles[shop]),
      ];
    }));
    expect(unknown([...texts, ...RULES.flatMap((part) => RULE_CHOICES[part].map((value) => ruleText(part, value)))])).toEqual([]);
    expect(count(yesterday, 'none', {}).quick).toBe(12);
    expect(requestInfo('nora', 'yesterday', 3).from).toBe('No supplier');
    expect(say('8 of 12 times Nora worked in the new ordering screen. Your page stayed closed.')).toBe('În 8 din 12 cazuri, Nora a lucrat în noul ecran de comenzi. Pagina ta a rămas închisă.');
  });
});
