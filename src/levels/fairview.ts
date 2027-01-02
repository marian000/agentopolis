import { KEEP, type Back, type Cause, type Deed, type Ending, type Front, type Letter, type Place, type Refusal, type Story, type Trait, type Want } from '../sim/fairview';

/**
 * The texts of Fairview Title. Before the end no text says what does not agree, which deed is worth asking for, or that
 * one answer is better than another.
 */

export const backNames: Readonly<Record<Back, string>> = { pencil: 'pencil', ink: 'ink', nothing: 'nothing' };
export const frontNames: Readonly<Record<Front, string>> = { typed: 'by typewriter', hand: 'by hand' };
export const traitNames: Readonly<Record<Trait, string>> = { back: 'On the back', scanner: 'Scanner', time: 'Scanned', front: 'The front' };
export const timeNames = ['Mon morning', 'Mon afternoon', 'Tue morning', 'Tue afternoon', 'Wed morning', 'Wed afternoon', 'Thu morning', 'Thu afternoon'] as const;
export const scannerText = (scanner: number) => `scanner ${scanner + 1}`;
export const whenText = ({ scanner, time }: Pick<Want, 'scanner' | 'time'>) => `Scanner ${scanner + 1}, ${timeNames[time]}`;
export const valueText = (want: Want, trait: Trait): string => (trait === 'back' ? backNames[want.back] : trait === 'scanner' ? scannerText(want.scanner) : trait === 'time' ? timeNames[want.time]! : frontNames[want.front]);
export function wantText({ front, scanner, time, back }: Want): string {
  const end = back === 'nothing' ? 'with an empty back' : back === 'ink' ? 'with ink on the back' : 'with pencil on the back';
  return `${front === 'typed' ? 'a typed deed' : 'a deed written by hand'} from scanner ${scanner + 1}, ${timeNames[time]}, ${end}`;
}
export const askText = (want: Want) => `“Bring me ${wantText(want)}.”`;
export const differText = (traits: readonly Trait[], no: number) => (traits.length ? `Different from deed ${no}: ${traits.map((trait) => traitNames[trait].toLowerCase()).join(', ')}.` : `Nothing differs from deed ${no}.`);
export const tripsText = (trips: number) => (trips === 1 ? 'He can go once more.' : `He can go ${trips} more times.`);

/* The papers */

const people = ['Harlan Voss', 'Edna Pruitt', 'Roy Tillman', 'Grace Oakley', 'Ivan Brandt', 'Opal Dunn', 'Cecil Moody', 'Thelma Hurst'] as const;
export const nameOf = (person: number) => people[person]!;
export const frontText = ({ people: [seller, buyer], lot }: Pick<Deed, 'people' | 'lot'>) => `${nameOf(seller)} sells to ${nameOf(buyer)} the whole of Lot ${lot}, Fairview Township, with the house and the well.`;
export const signedText = (year: number) => `Signed in the year ${year}, before the county clerk.`;
export const clauseText = (lot: number) => `Subject to a right of way 12 feet wide along the north line, for the owners of Lot ${lot + 1}, for all time.`;

/* What the player says */

export const placeNames: Readonly<Record<Place, string>> = {
  reader: 'The program had the clause and missed it', scan: 'The clause never reached the program', paper: 'The papers do not really say it', unsure: 'I cannot say yet',
};
export const causeNames: Readonly<Record<Cause, string>> = {
  side: 'A scanner was set to scan only the front', blank: 'Both sides were scanned, then backs that looked blank were thrown away', reader: 'The program reads backs badly', unsure: 'I cannot tell these apart yet',
};
export const letterNames: Readonly<Record<Letter, string>> = {
  all: '“The register is right now. We found the bad crates.”', known: '“These crates stay and are read again. For the rest I can name the deeds I opened, and nothing more.”',
  share: '“I opened a few and many were wrong, so about that share of the register is wrong.”',
};
export const refusalTexts: Readonly<Record<Refusal, string>> = {
  done: 'The truck has left.', known: 'You have that already.', early: 'First say where the clause got lost, and ask Walt for a deed.', trips: 'Walt cannot go down again before Friday.', room: `There is room for ${KEEP} crates.`,
  unknown: 'There is no such deed here.',
};
export const fairviewTerms = [
  ['Controlled comparison', 'Two cases that differ in one single thing. When they end differently, that thing matters.'],
  ['Confidence', 'How sure a program is of what it read. It says nothing about a page that it never got.'],
  ['Selection bias', 'Cases that were picked because something is wrong with them cannot tell how often it is wrong.'],
] as const;

/* The end */

export const rangeText = ({ from, to }: Pick<Story, 'from' | 'to'>) => `from ${timeNames[from]} to ${timeNames[to]}`;
export function headText({ standing, isRight, inkLost, inkKept, result: { kept, gone, most } }: Ending): string {
  if (standing === 'shown') return !gone ? 'Your explanation fits what you found, and no lost clause left' : kept === most ? 'Your explanation fits what you found, and the room was used as well as it could be' : 'Your explanation fits what you found. Some clauses left that could have stayed';
  if (standing === 'against') return 'One of your own deeds speaks against it';
  if (standing === 'fits') return isRight ? 'You named it, and could not have shown it' : 'It was something else, and your deeds could not tell';
  return inkLost || inkKept ? 'You left it open, and your deeds did tell' : 'You said that you did not know, and that was true';
}
/** What the compared deeds say, and nothing that only the game knows. */
export function toldOf({ compared, inkLost, inkKept, elsewhere }: Ending, place: Place, first: number): readonly string[] {
  const wrong = compared.filter(({ back, images }) => back !== 'nothing' && images === 1).length, said: string[] = [];
  said.push(!compared.length ? 'You compared no deed with its file, on both sides. So you cannot tell Lorraine anything about the two.'
    : compared.length === 1 ? 'You compared one single deed with its file, on both sides.'
    : `You compared ${compared.length} deeds with their files. ${wrong} of them had a clause on the back that is not in the file. In each of them the register agrees with the images in the file.`);
  if (wrong && place !== 'scan') said.push(`At first you wrote: “${placeNames[place]}”. The file has one image, and the clause is not on it. The program never had it.`);
  if (inkLost) said.push(`Deed ${inkLost.no} has ink on the back, and the file has no image of it. A scanner that sees only the front explains that. To throw such a page away as blank, the setting would have to be very strict.`);
  if (inkKept) said.push(`Deed ${inkKept.no} kept its ink, at a time when pencil was lost. So the scanner saw both sides of that one. Throwing pale backs away is the best explanation you have, not a proven one.`);
  if (elsewhere) said.push(`Deed ${elsewhere.no} lost its back on scanner ${elsewhere.scanner + 1}. So scanner ${first + 1} alone does not explain it.`);
  if (!inkLost && !inkKept) said.push('Nothing you opened tells a scanner that saw only the front from one that threw pale backs away.');
  if (compared.some(({ back, images }) => back === 'nothing' && images === 1)) said.push('An empty back is never a loss. One image shows that this crate keeps no empty backs, but not why.');
  return said;
}
export function letterText(letter: Letter, { compared }: Ending): string {
  if (letter === 'share') return `You wrote that ${compared.filter(({ back, images }) => back !== 'nothing' && images === 1).length} of ${compared.length} tells how much of the register is wrong. It does not: you went looking for these deeds, and two were handed to you because they were wrong.`;
  return letter === 'all' ? 'You wrote that the register is right now. Nothing you opened says that about the crates you did not open.' : 'You wrote which crates are read again, and left the rest open. That is as much as you know.';
}
export const settingText = ({ setting, scanners, from, to }: Story) =>
  setting === 'side' ? `Scanner ${scanners[0]! + 1} was set to “front only”, ${rangeText({ from, to })}. Every back is missing, pencil or ink.`
    : `All three scanners were set to “remove blank pages”, ${rangeText({ from, to })}. They saw both sides and threw away backs that were pale enough to look empty. Ink stayed.`;
export function cratesText({ result: { kept, gone, most } }: Ending, crates: number): readonly string[] {
  return [
    `Counted by the game, not by anything you could open: ${kept + gone} clauses were lost in ${crates} crates. You kept ${kept} of them within reach.`,
    !gone ? 'None went into storage.' : `${gone} went into storage, and the register says “none” for each.`,
    ...(gone && most < kept + gone ? [`There were more such crates than places. The most that ${KEEP} crates could hold is ${most}.`] : []),
  ];
}
export const idleText = (idle: number, days: number) => (idle === 1 ? `1 of the crates you kept was complete. Walt scans it again by hand for nothing, ${days} days.` : `${idle} of the crates you kept were complete. Walt scans them again by hand for nothing, ${days} days.`);
export const answerText = ({ back, images }: Pick<Deed, 'back' | 'images'>) => (back === 'nothing' ? 'nothing to lose' : images === 1 ? 'back missing' : 'back there');
export const singleText = (single: number, asked: number) =>
  !single ? 'Each of your requests changed several things at once, or nothing. When two such deeds end differently, you cannot say which of the changes did it.'
    : `Requests that changed one single thing from a deed that already lay open: ${single} of ${asked}. When such a pair ends differently, that one thing matters.`;
export const turnText = ({ then, now }: { readonly then: Want; readonly now: Want }) =>
  `At the first Fairview your second request was ${wantText(then)}. Here it was ${wantText(now)}. ${wantText(then) === wantText(now) ? 'You began with the same question and got another answer. The next step was the same.' : 'You began with the same question, got another answer, and went on differently.'}`;
