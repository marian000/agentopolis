/**
 * The catalogs behind “The wrong part”, and what people ask for. A family is what a search by meaning brings back
 * together, the best-selling page first. Nothing here says how a request ends: that follows from the pages, see `part.ts`.
 */

/** What a page can say about a part. A field that is missing here is missing in the catalog too. */
export type Details = Readonly<Record<string, string>>;

export interface Page {
  readonly name: string;
  readonly code: string | null;
  readonly details: Details;
  /** From the second supplier. */
  readonly isNew: boolean;
}
export interface Family {
  readonly electrical: boolean;
  readonly pages: readonly Page[];
}

const page = (name: string, details: Details = {}, code: string | null = null): Page => ({ name, code, details, isNew: false });
const fresh = (name: string, details: Details = {}, code: string | null = null): Page => ({ name, code, details, isNew: true });
const family = (...pages: readonly Page[]): Family => ({ electrical: false, pages });
const electrical = (...pages: readonly Page[]): Family => ({ electrical: true, pages });

export const families = {
  pads: family(
    page('Trail 4, front pads, 2021', { side: 'front', year: '2021' }, 'BK-204'),
    page('Trail 4, rear pads, 2020', { side: 'rear', year: '2020' }, 'BK-230'),
    page('Trail 4, rear pads, 2021', { side: 'rear', year: '2021' }, 'BK-240'),
    page('Trail 4, front pads, 2020', { side: 'front', year: '2020' }, 'BK-203'),
  ),
  chain: family(
    page('Chain, 10 gears', { gears: '10' }, 'CH-10'),
    page('Chain, 11 gears', { gears: '11' }, 'CH-11'),
    page('Chain, 9 gears', { gears: '9' }, 'CH-9'),
    page('Chain, 8 gears', { gears: '8' }, 'CH-8'),
  ),
  tape: family(page('Handlebar tape, red', { color: 'red' }), page('Handlebar tape, black', { color: 'black' }, 'HT-2'), page('Handlebar tape, white', { color: 'white' })),
  bell: family(page('Bell for children', { for: 'children' }), page('Bell, loud', { for: 'adults' }, 'BL-7')),
  cover: family(page('Saddle cover, white', { color: 'white' }), page('Saddle cover, black', { color: 'black' }, 'SC-1')),
  grips: family(page('Grips, grey', { color: 'grey' }), page('Grips, black', { color: 'black' }, 'GR-5')),
  spoke: family(page('Spoke, 260 mm', { size: '260' }, 'SP-260'), page('Spoke, 310 mm', { size: '310' }, 'SP-310')),
  screw: family(page('Screw, 5 mm', { size: '5' }, 'SW-5'), page('Screw, 6 mm', { size: '6' }, 'SW-6')),
  cable: family(
    page('Cable for gears', { for: 'gears' }, 'CB-101'),
    page('Cable for brakes', { for: 'brakes' }, 'CB-110'),
  ),
  pedal: family(
    page('Cargo Mini, right pedal', { side: 'right', bike: 'mini' }, 'PD-4'),
    page('Cargo Max, right pedal', { side: 'right', bike: 'max' }, 'PD-6'),
    page('Cargo Mini, left pedal', { side: 'left', bike: 'mini' }, 'PD-3'),
    page('Cargo Max, left pedal', { side: 'left', bike: 'max' }, 'PD-5'),
  ),
  mudguard: family(
    page('Mudguard, 26 inch', { size: '26' }, 'MG-26'),
    page('Mudguard, 27 inch', { size: '27' }),
    page('Mudguard, 29 inch', { size: '29' }),
    page('Mudguard, 24 inch', { size: '24' }),
    page('Mudguard, 20 inch', { size: '20' }),
    page('Mudguard, 28 inch', { size: '28' }, 'MG-28'),
  ),
  kickstand: family(
    page('Kickstand, tall frame', { frame: 'tall' }, 'KS-3'),
    page('Kickstand, very tall frame', { frame: 'very tall' }),
    page('Kickstand, folding bike', { frame: 'folding' }),
    page('Kickstand, cargo bike', { frame: 'cargo' }),
    page('Kickstand, children’s bike', { frame: 'children' }),
    page('Kickstand, short frame', { frame: 'short' }),
  ),
  // In the next families the right page does not use the word that people use.
  lamp: electrical(
    page('Town lamp, 6 volts', { volts: '6' }, 'LP-6'),
    page('Commuter lamp, 12 volts', { volts: '12' }, 'LP-12'),
    page('Commuter lamp Plus, 12 volts', { volts: '12' }),
    page('Commuter lamp Mini, 12 volts', { volts: '12' }),
    page('Commuter lamp Max, 12 volts', { volts: '12' }),
  ),
  bulb: electrical(
    page('Bulb, 6 volts', { volts: '6' }, 'BU-6'),
    page('Classic bulb, clear, 12 volts', { volts: '12' }),
    page('Classic bulb, warm, 12 volts', { volts: '12' }),
    page('Classic bulb, small, 12 volts', { volts: '12' }),
    page('Classic bulb, bright, 12 volts', { volts: '12' }),
  ),
  tube: family(
    page('Tube, 26 inch', { size: '26' }, 'TB-26'),
    page('Plain tube, 27 inch', { size: '27' }),
    page('Plain tube, 28 inch', { size: '28' }, 'TB-28'),
    page('Plain tube, 29 inch', { size: '29' }),
    page('Plain tube, 20 inch', { size: '20' }),
  ),
  saddle: family(
    page('Saddle, narrow', { width: 'narrow' }, 'SD-7'),
    page('Soft saddle, wide', { width: 'wide' }),
    page('Soft saddle with gel, wide', { width: 'wide' }),
    page('Soft saddle with springs, wide', { width: 'wide' }),
    page('Soft saddle for children', { width: 'children' }),
  ),
  lock: family(
    page('Lock, 90 cm', { size: '90' }, 'LK-90'),
    page('Strong lock, 60 cm', { size: '60' }),
    page('Strong lock, 70 cm', { size: '70' }),
    page('Strong lock, 120 cm', { size: '120' }),
    page('Strong lock, 150 cm', { size: '150' }),
  ),
  pump: family(
    page('Pump, short', { size: 'short' }, 'PU-1'),
    page('Travel pump, long', { size: 'long' }),
    page('Travel pump, steel, long', { size: 'long' }),
    page('Travel pump, plastic, long', { size: 'long' }),
    page('Travel pump, folding, long', { size: 'long' }),
  ),
  // Most of these pages come with the second supplier.
  rear: electrical(
    page('Rear lamp, battery', { power: 'battery' }, 'RL-1'),
    page('Rear lamp, two batteries', { power: 'two batteries' }),
    fresh('Rear lamp, hub dynamo', { power: 'hub dynamo' }, 'VF-31'),
  ),
  front: electrical(
    page('Front lamp, battery', { power: 'battery' }, 'FL-1'),
    page('Front lamp, two batteries', { power: 'two batteries' }),
    fresh('Front lamp, hub dynamo', { power: 'hub dynamo' }, 'VF-30'),
  ),
  charger: electrical(fresh('Charger', {}, 'VF-60'), fresh('Charger, 48 volts', { volts: '48' }, 'VF-61')),
  rack: family(
    page('Rear rack, tall frame', { frame: 'tall' }, 'RR-2'),
    page('Rear rack, very tall frame', { frame: 'very tall' }),
    fresh('Rear rack, cargo bike', { frame: 'cargo' }),
    fresh('Rear rack, folding bike', { frame: 'folding' }),
    fresh('Rear rack, children’s bike', { frame: 'children' }),
    fresh('Rear rack, short frame', { frame: 'short' }, 'VF-12'),
  ),
  tire: family(
    page('Winter tire, wide', { width: 'wide', studs: 'no' }, 'WT-1'),
    fresh('Winter tire, wide, with studs', { width: 'wide', studs: 'yes' }),
    fresh('Winter tire, very wide', { width: 'very wide', studs: 'no' }),
    fresh('Winter tire, very wide, with studs', { width: 'very wide', studs: 'yes' }),
    fresh('Winter tire, medium', { width: 'medium', studs: 'no' }, 'VF-42'),
    fresh('Winter tire, medium, with studs', { width: 'medium', studs: 'yes' }),
    fresh('Winter tire, narrow', { width: 'narrow', studs: 'no' }, 'VF-40'),
    fresh('Winter tire, narrow, with studs', { width: 'narrow', studs: 'yes' }),
  ),
  adapter: family(
    page('Brake adapter, new mount', { mount: 'new' }, 'BA-1'),
    fresh('Brake adapter, flat mount', { mount: 'flat' }),
    fresh('Brake adapter, cargo mount', { mount: 'cargo' }),
    fresh('Brake adapter, long mount', { mount: 'long' }),
    fresh('Brake adapter, old mount', { mount: 'old' }, 'VF-20'),
  ),
  latch: family(
    page('Latch for a box', { for: 'box' }, 'LT-1'),
    fresh('Latch for a bag', { for: 'bag' }),
    fresh('Latch for a trailer', { for: 'trailer' }),
    fresh('Latch for a child seat', { for: 'child seat' }),
    fresh('Latch for a basket', { for: 'basket' }, 'VF-25'),
  ),
  /** Two suppliers gave two different parts the same number. */
  nines: family(page('Washer, City Parts', { from: 'city' }, '900'), fresh('Hook, Velo Freight', { from: 'freight' }, '900')),
} as const satisfies Readonly<Record<string, Family>>;
export type FamilyId = keyof typeof families;

export interface Request {
  readonly id: string;
  readonly text: string;
  /** What the search by meaning understands. For a code it is not needed. */
  readonly family: FamilyId | null;
  readonly code: string | null;
  /** What the request says about the part. Nothing means that it leaves the choice open. */
  readonly wants: Details;
  /** A word that people use, and that stands on some of the pages. */
  readonly word: string | null;
  /** Nora is in the middle of a repair. */
  readonly busy: boolean;
}

type Row = Omit<Request, 'id' | 'busy'>;
const code = (text: string): Row => ({ text, family: null, code: text, wants: {}, word: null });
const ask = (text: string, of: FamilyId, wants: Details = {}, word: string | null = null): Row => ({ text, family: of, code: null, wants, word });
const busy = (row: Row) => ({ ...row, busy: true });
const list = (from: number, rows: readonly (Row & { readonly busy?: boolean })[]): readonly Request[] => rows.map((row, i) => ({ busy: false, ...row, id: String(from + i) }));

/* The requests, by family. */

const redTape = ask('Red handlebar tape', 'tape', { color: 'red' });
const childBell = ask('Bell for a child’s bike', 'bell', { for: 'children' });
const whiteCover = ask('White saddle cover', 'cover', { color: 'white' });
const greyGrips = ask('Grey grips', 'grips', { color: 'grey' });
const chain11 = ask('Narrow chain, 11 gears', 'chain', { gears: '11' });
const chain9 = ask('Narrow chain, 9 gears', 'chain', { gears: '9' });
const rearPads = ask('Rear pads, Trail 4, 2021', 'pads', { side: 'rear', year: '2021' });
const leftPedal = ask('Left pedal, Cargo Mini', 'pedal', { side: 'left', bike: 'mini' });
const brakeCable = ask('Short brake cable', 'cable', { for: 'brakes' });
const lamp6 = ask('Commuter lamp, 6 volts', 'lamp', { volts: '6' }, 'Commuter');
const bulb6 = ask('Classic bulb, 6 volts', 'bulb', { volts: '6' }, 'Classic');
const tube26 = ask('Plain tube, 26 inch', 'tube', { size: '26' }, 'Plain');
const softSaddle = ask('Soft saddle, narrow', 'saddle', { width: 'narrow' }, 'Soft');
const strongLock = ask('Strong lock, 90 cm', 'lock', { size: '90' }, 'Strong');
const travelPump = ask('Travel pump, short', 'pump', { size: 'short' }, 'Travel');
const guard28 = ask('Mudguard, Tour 28', 'mudguard', { size: '28' });
const shortStand = ask('Kickstand, short frame', 'kickstand', { frame: 'short' });
const rearLamp = ask('Rear lamp, hub dynamo', 'rear', { power: 'hub dynamo' });
const shortRack = ask('Rear rack, short frame', 'rack', { frame: 'short' });
const narrowTire = ask('Winter tire, narrow', 'tire', { width: 'narrow', studs: 'no' });
const oldAdapter = ask('Adapter, old brake mount', 'adapter', { mount: 'old' });
const charger = ask('Charger, 36 volts', 'charger', { volts: '36' });
const oldGuard = ask('Mudguard, old touring bike', 'mudguard');
const spoke = ask('Broken spoke', 'spoke');
const oldSaddle = ask('Same saddle as before', 'saddle');
const oldPedal = ask('A pedal like my old one', 'pedal');
const lostScrew = ask('The screw I lost', 'screw');
const oldLever = ask('A cable that does not break', 'cable');
const twoOwners = code('900');

/** Three visits, twelve requests each. The first twelve are known, the others nobody has seen before they come. */
export interface Season {
  readonly known: readonly Request[];
  readonly launch: readonly Request[];
  readonly second: readonly Request[];
}
export const seasons: readonly Season[] = [
  {
    known: list(1, [code('BK-204'), busy(code('BK-240')), code('CH-8'), code('SP-310'), redTape, childBell, busy(chain11), rearPads, busy(lamp6), oldGuard, spoke, oldSaddle]),
    launch: list(13, [code('CB-101'), busy(code('CB-110')), code('CH-9'), whiteCover, busy(chain9), busy(leftPedal), busy(tube26), busy(bulb6), oldLever, guard28, shortStand, oldPedal]),
    second: list(25, [code('VF-42'), twoOwners, greyGrips, rearLamp, shortRack, narrowTire, oldAdapter, code('VF-25'), busy(brakeCable), busy(softSaddle), charger, code('SP-260')]),
  },
  // People use their own words, and seldom ask for something rare.
  {
    known: list(1, [busy(code('BK-204')), code('CH-8'), redTape, busy(tube26), lamp6, softSaddle, busy(chain11), rearPads, strongLock, oldGuard, spoke, childBell]),
    launch: list(13, [code('CB-101'), code('CH-9'), busy(travelPump), busy(bulb6), busy(leftPedal), tube26, chain9, whiteCover, strongLock, oldLever, oldPedal, guard28]),
    second: list(25, [code('VF-42'), greyGrips, busy(softSaddle), lamp6, busy(rearLamp), brakeCable, busy(travelPump), chain11, bulb6, twoOwners, narrowTire, lostScrew]),
  },
  // Almost everybody knows the number of the part.
  {
    known: list(1, [code('BK-204'), busy(code('BK-240')), code('CH-8'), code('SP-310'), code('MG-28'), code('TB-28'), code('LP-6'), busy(rearPads), code('PD-3'), code('GR-5'), tube26, spoke]),
    launch: list(13, [code('CB-101'), busy(code('CB-110')), code('CH-9'), code('KS-3'), code('TB-26'), code('LK-90'), code('PD-5'), busy(code('BU-6')), code('SD-7'), busy(chain9), guard28, oldPedal]),
    second: list(25, [code('VF-42'), code('VF-31'), busy(code('VF-12')), code('VF-20'), code('VF-25'), code('CB-101'), code('LP-12'), code('CH-10'), code('WT-1'), twoOwners, busy(brakeCable), charger]),
  },
];

/** Pages of the new catalog that the player can turn into tests. */
export const newTests: readonly Request[] = [
  { ...ask('Front lamp, hub dynamo', 'front', { power: 'hub dynamo' }), id: 'T1', busy: false },
  { ...ask('Winter tire, narrow, with studs', 'tire', { width: 'narrow', studs: 'yes' }), id: 'T2', busy: false },
  { ...ask('Charger, 24 volts', 'charger', { volts: '24' }), id: 'T3', busy: false },
  { ...code('VF-40'), id: 'T4', busy: false },
  { ...code('900'), id: 'T5', busy: false },
  { ...ask('Latch for a bag', 'latch', { for: 'bag' }), id: 'T6', busy: false },
];
