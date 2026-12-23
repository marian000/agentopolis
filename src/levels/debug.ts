import type { Look } from '../map/district';
import { BUGS, bugRules, countDay, isRepaired, repair, runMessage, type BugId, type Outcome, type Run } from '../sim/debug';
import type { Story } from './frank-stories';
import type { Place } from './place';

/** Three broken programs at a vet clinic. All people, messages and numbers are invented. */

export interface MessageInfo {
  readonly pet: string;
  readonly day: string;
  readonly note: string;
  readonly look: Look;
  /** What the owner reads when the program books. */
  readonly booked: string;
  /** Shown after a day, next to what the owner read. */
  readonly truth: string;
  /** Nobody has seen this kind before the day starts. */
  readonly isNew?: boolean;
}

export interface FixInfo {
  readonly name: string;
  readonly note: string;
  readonly code: string;
}

export interface BugInfo {
  readonly title: string;
  readonly quote: string;
  readonly now: string;
  readonly program: readonly { readonly code: string; readonly means: string }[];
  readonly evidence: readonly { readonly name: string; readonly code: string }[];
  readonly messages: Readonly<Record<string, MessageInfo>>;
  readonly fixes: Readonly<Record<string, FixInfo>>;
  /** What the owner reads when nothing was booked. For a crash, the error in plain words. */
  readonly says: Readonly<Record<string, string>>;
  readonly concept: string;
  readonly learned: string;
  readonly think: string;
}

export const debugPerson = 'Hannah';

export const bugInfo: Readonly<Record<BugId, BugInfo>> = {
  pages: {
    title: 'It stops on Wednesday',
    quote: 'For Monday it works. For Wednesday it breaks. And I do have room on Wednesday!',
    now: 'Eight owners write every day. The program reads the message, asks the calendar for free times and books one.',
    program: [
      { code: 'def book(message):', means: 'One owner writes, and this program answers.' },
      { code: '    wish = model.extract(message)', means: 'The model turns the message into two facts: which pet, and which day.' },
      { code: '    reply = calendar.get("/free", day=wish["day"])', means: 'Asks the calendar for the free times of that day.' },
      { code: '    slots = reply["slots"]', means: 'Takes the list of free times out of the answer.' },
      { code: '    first = slots[0]', means: 'Takes the first time on the list.' },
      { code: '    calendar.post("/book", slot=first, pet=wish["pet"])', means: 'Books that time for the pet.' },
      { code: '    return f"See you at {first}!"', means: 'Writes back to the owner.' },
    ],
    evidence: [
      { name: 'The error', code: 'IndexError: list index out of range\n  line 5: first = slots[0]' },
      { name: 'What the calendar answered for Wednesday', code: '200 OK  {"slots": [], "page": 1, "next_page": 2}' },
      { name: 'And for Saturday', code: '200 OK  {"slots": [], "page": 1, "next_page": null}' },
    ],
    messages: {
      monday: { pet: 'Rex', day: 'for Monday', note: 'It worked', look: 'car-blue', booked: 'See you at 9:00!', truth: 'Free from 9:00' },
      wednesday: { pet: 'Milo', day: 'for Wednesday', note: 'It stopped', look: 'car-red', booked: 'See you at 16:30!', truth: 'Free at 16:30' },
      saturday: { pet: 'Luna', day: 'for Saturday', note: 'It stopped too', look: 'car-green', booked: 'See you at 10:00!', truth: 'Really full' },
      holiday: { pet: 'Coco', day: 'before the holiday', note: 'New', look: 'car-violet', booked: 'See you at 17:45!', truth: 'Free at 17:45, on page 3', isNew: true },
    },
    fixes: {
      retry: { name: 'Ask three times', note: 'If the calendar does not answer', code: '    reply = calendar.get("/free", day=wish["day"], tries=3)' },
      second: { name: 'Read page 2 too', note: 'Two pages, on every day', code: '    slots = reply["slots"] + get_page(2)["slots"]' },
      every: { name: 'Read until there is no next page', note: 'One page after the other', code: '    slots = [slot for page in all_pages(reply) for slot in page["slots"]]' },
      none: { name: 'Go on without a time', note: 'If the list is empty, the time is None', code: '    first = slots[0] if slots else None' },
      full: { name: 'Say “we are full”', note: 'If the list is empty', code: '    if not slots: return "Sorry, we are full that day."\n    first = slots[0]' },
    },
    says: {
      full: 'Sorry, we are full that day.',
      none: 'See you at None!',
      index: 'IndexError: the list is empty, so it has no first time.',
    },
    concept: 'Root cause',
    learned: 'The place where a problem starts. The program stopped at line 5, but line 5 only found an empty list. Ask where the wrong value came from, and walk back.',
    think: 'If you only make the error go away, who finds out that the answer is still wrong?',
  },
  date: {
    title: 'The visit that cannot happen',
    quote: 'Milo has a visit on February 30. Who checks these things?',
    now: 'Eight owners write every day. The model writes the wish as JSON, and the calendar saves what it gets. The clinic is open Monday to Saturday.',
    program: [
      { code: 'def book(message):', means: 'One owner writes, and this program answers.' },
      { code: '    text = model.ask(PROMPT + message)', means: 'Asks the model for the pet and the day, written as JSON. A model answers with text.' },
      { code: '    wish = json.loads(text)', means: 'Turns the text into data. It stops if there is anything but JSON in it.' },
      { code: '    if "day" not in wish: return ask_owner("Which day?")', means: 'If there is no day at all, the front desk asks the owner.' },
      { code: '    calendar.post("/book", wish)', means: 'Saves the visit in the calendar. The calendar takes any text as a day.' },
      { code: '    return f"See you on {wish[\'day\']}!"', means: 'Writes back to the owner.' },
    ],
    evidence: [
      { name: 'What the model wrote for Rex, Milo and Luna', code: '{"pet": "Rex", "day": "2027-02-09"}\n{"pet": "Milo", "day": "2027-02-30"}\nSure! Here it is: {"pet": "Luna", "day": "2027-02-10"}' },
      { name: 'The log', code: 'Rex   200 OK  saved\nMilo  200 OK  saved\nLuna  JSONDecodeError, line 3' },
    ],
    messages: {
      rex: { pet: 'Rex', day: 'Feb 9', note: 'It worked', look: 'car-blue', booked: 'See you on 2027-02-09!', truth: 'A Tuesday, the clinic is open' },
      milo: { pet: 'Milo', day: '“Feb 30”', note: 'Saved, but no such day', look: 'car-red', booked: 'See you on 2027-02-30!', truth: 'There is no such day. The owner meant January 30' },
      luna: { pet: 'Luna', day: 'Feb 10', note: 'It stopped', look: 'car-green', booked: 'See you on 2027-02-10!', truth: 'A Wednesday, the clinic is open' },
      sunday: { pet: 'Coco', day: 'Feb 14', note: 'New', look: 'car-violet', booked: 'See you on 2027-02-14!', truth: 'A Sunday, the clinic is closed', isNew: true },
      noday: { pet: 'Bruno', day: '“soon”', note: 'New', look: 'car-blue', booked: 'See you soon!', truth: 'The owner named no day', isNew: true },
    },
    fixes: {
      prompt: { name: 'Tell the model', note: '“Write only real dates”', code: '    text = model.ask(PROMPT + "Write only real dates. " + message)' },
      schema: { name: 'Give the model a form', note: 'Only JSON: a pet, and a day if there is one', code: '    text = model.ask(PROMPT + message, schema=Booking)' },
      real: { name: 'Is it a real date?', note: 'If not, ask the owner', code: '    if not is_real_date(wish.get("day")): return ask_owner("Which day?")' },
      open: { name: 'Is the clinic open that day?', note: 'If not, ask the owner', code: '    if not is_open_day(wish.get("day")): return ask_owner("Which day?")' },
      pass: { name: 'Ignore calendar errors', note: 'Go on if saving fails', code: '    try: calendar.post("/book", wish)\n    except ApiError: pass' },
    },
    says: {
      moved: 'See you on 2027-03-02!',
      which: 'Which day do you mean? The front desk will call you.',
      json: 'JSONDecodeError: there is a sentence before the JSON.',
    },
    concept: 'Validation',
    learned: 'Checking an answer before you use it. First the form: is it JSON, is there a day? Then the meaning: can this day be true? A form can be perfect and still say February 30.',
    think: 'Which of these checks could the model do, and which must be done by the program?',
  },
  quiet: {
    title: 'Nobody complained',
    quote: 'My mornings are empty, and your log says that all is well!',
    now: 'Eight owners write every day. In the morning many clinics use the same calendar. No error was ever written down.',
    program: [
      { code: 'def answer(message):', means: 'One owner writes, and this program answers.' },
      { code: '    wish = model.extract(message)', means: 'The model turns the message into two facts: which pet, and which day.' },
      { code: '    try: slots = calendar.free(wish["day"], timeout=1)', means: 'Asks the calendar for free times. After 1 second without an answer, this line fails.' },
      { code: '    except Exception: slots = []', means: 'If the line above fails, for any reason, the list of free times is empty.' },
      { code: '    if not slots: return "Sorry, we are full that day."', means: 'With an empty list, the owner reads this.' },
      { code: '    calendar.book(slots[0], wish["pet"])', means: 'Books the first free time for the pet.' },
      { code: '    return f"See you at {slots[0]}!"', means: 'Writes back to the owner.' },
    ],
    evidence: [
      { name: 'Your log', code: '09:05  Milo  "Sorry, we are full that day."  200 OK\n14:10  Rex   "See you at 15:00!"             200 OK' },
      { name: 'What the calendar wrote down', code: '09:05  /free  8 free times   answer took 3.0 s\n14:10  /free  2 free times   answer took 0.4 s' },
    ],
    messages: {
      afternoon: { pet: 'Rex', day: 'afternoon', note: 'It worked', look: 'car-blue', booked: 'See you at 15:00!', truth: 'Free at 15:00' },
      morning: { pet: 'Milo', day: '9 in the morning', note: 'Read “we are full”', look: 'car-red', booked: 'See you at 11:00!', truth: 'Eight free times' },
      friday: { pet: 'Luna', day: 'for Friday', note: 'Read “we are full”', look: 'car-green', booked: 'See you at 10:00!', truth: 'Really full' },
      down: { pet: 'Coco', day: 'in the evening', note: 'New', look: 'car-violet', booked: 'See you at 12:00!', truth: 'Three free times, but the calendar was off', isNew: true },
    },
    fixes: {
      five: { name: 'Wait up to 5 seconds', note: 'Then this line fails', code: '    try: slots = calendar.free(wish["day"], timeout=5)' },
      forever: { name: 'Wait as long as it takes', note: 'This line never gives up', code: '    try: slots = calendar.free(wish["day"], timeout=None)' },
      write: { name: 'Write the error down', note: 'Then go on as before', code: '    except Exception as error: log.write(error); slots = []' },
      call: { name: 'Say that you do not know', note: 'The front desk calls back', code: '    except Exception: return front_desk.call_back(message)' },
      maybe: { name: 'Say it more carefully', note: '“We are probably full”', code: '    if not slots: return "Sorry, we are probably full that day."' },
    },
    says: {
      full: 'Sorry, we are full that day.',
      maybe: 'Sorry, we are probably full that day.',
      call: 'We cannot see the calendar now. The front desk will call you.',
      waiting: 'Nothing yet. The program is still waiting for the calendar.',
    },
    concept: 'Silent failure',
    learned: 'Something goes wrong, and nobody gets told. “No free times” and “no answer” became the same empty list. A program must be able to say that it does not know.',
    think: 'Which is worse for the clinic: a program that stops, or one that says something wrong?',
  },
};

export const debugPlace: Place = {
  client: 'Willow Vet',
  portrait: { back: '#C9F0D8', shirt: '#1F8A5B', skin: '#F0C7A4', hair: '#B4552D', style: 'bun' },
  buildings: [
    { name: 'Your program', look: 'tower', about: 'The Python code your agents wrote. Every message starts here.' },
    { name: 'Model', look: 'large', about: 'Reads what the owner wrote and pulls out the pet and the day.' },
    { name: 'Calendar', look: 'store', about: 'A service from another company. It answers through an API: your program asks, and gets data back. It saves whatever it gets, and a page that does not exist comes back empty.' },
    { name: 'Error log', look: 'booth', about: 'When the program stops, the error is written here, with the number of the line. If it does not stop, nothing is written.' },
  ],
  shop: { name: 'Willow Vet', about: 'A small clinic for animals. An owner with a wrong answer stands at a closed door, or goes to another vet.' },
  office: { name: 'Front desk', about: 'Calls owners when the program does not know. That takes time, but the owner gets a true answer.' },
};

export const outcomeWords: Readonly<Record<Outcome, string>> = {
  right: 'True answer',
  later: 'Front desk calls',
  crash: 'It stopped',
  stuck: 'Still waiting',
  silent: 'Wrong, and no error',
};

/** What the owner reads, or the error if there is no answer. */
export const readBy = (bug: BugId, message: string, { says }: Run) => (says === 'booked' ? bugInfo[bug].messages[message]!.booked : bugInfo[bug].says[says]!);

/** A wrong answer can still be in the log, if the program writes it down. */
export const endOf = ({ outcome, logged }: Run) => (outcome === 'silent' && logged ? 'Wrong, but in the log' : outcomeWords[outcome]);

/** One old message, sent again: what the owner gets, and what the log says. The player has to judge. */
export function messageStory(bug: BugId, fixes: readonly string[], message: string): Story {
  const run = runMessage(bug, fixes, message);
  const text = readBy(bug, message, run);
  if (run.outcome === 'crash') return { tone: 'bad', title: `It stops at line ${run.line}`, text: `In the log: ${text}` };
  if (run.outcome === 'stuck') return { tone: 'plain', title: `It waits at line ${run.line}`, text: 'In the log: nothing.' };
  return { tone: 'plain', title: `“${text}”`, text: run.logged ? 'The owner reads this. In the log: TimeoutError, line 3.' : 'The owner reads this. In the log: 200 OK.' };
}

export function dayStory(bug: BugId, fixes: readonly string[]): Story {
  const { crash, stuck, silent, later } = countDay(bug, fixes);
  const isLogged = Object.keys(bugRules[bug].messages).some((message) => { const run = runMessage(bug, fixes, message); return run.outcome === 'silent' && run.logged; });
  if (silent > 0 && isLogged) return { tone: 'bad', title: `Wrong answers, but in the log: ${silent}`, text: 'You can read tomorrow what went wrong today. The owners still read something that is not true.' };
  if (silent > 0) return { tone: 'bad', title: `Wrong answers without an error: ${silent}`, text: 'The log does not mention them. You only know because the owners called the clinic.' };
  if (stuck > 0) return { tone: 'costly', title: `Owners without an answer: ${stuck}`, text: 'The program still waits. That is not an error, so the log does not mention it.' };
  if (crash > 0) return { tone: 'costly', title: `Owners without an answer: ${crash}`, text: 'That is loud, so somebody can help. But these owners still wait for an answer.' };
  if (later > 0) return { tone: 'good', title: 'Every answer was true', text: 'When the program did not know, it said so, and a person took over.' };
  return { tone: 'good', title: 'Every answer was true', text: 'Nothing stopped, and nobody read anything wrong.' };
}

export const hannahSays = (bug: BugId, fixes: readonly string[]) => (isRepaired(bug, fixes) ? 'Every owner got a true answer today. Thank you!' : countDay(bug, fixes).silent + countDay(bug, fixes).stuck ? 'Owners are calling me, and I do not know what to tell them!' : 'It stopped again. At least I know it.');

/** Every set of repairs a player can make. */
export const everyRepair = (bug: BugId) =>
  Object.keys(bugRules[bug].fixes).reduce<(readonly string[])[]>((all, fix) => {
    const more = all.map((one) => repair(bug, one, fix)).filter((next) => next.includes(fix));
    const known = new Set(all.map((one) => [...one].sort().join()));
    return [...all, ...more.filter((next) => { const key = [...next].sort().join(); return !known.has(key) && known.add(key); })];
  }, [[]]);

export const nextBug = (bug: BugId): BugId => BUGS[(BUGS.indexOf(bug) + 1) % BUGS.length]!;
export const debugSimplified = 'Real programs are longer, and the evidence is spread over many files. Here every wrong answer is found the same evening. In real life a silent failure can go on for months.';
