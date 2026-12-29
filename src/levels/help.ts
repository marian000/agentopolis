import type { DistrictHint } from '../game/district-help';
import type { BugId } from '../sim/debug';
import type { ContractId } from './contracts/contract';

/** Help that the player can ask for. Tours explain the controls of a screen, hints help with one puzzle. */

export const TOURS = ['llm', 'router', 'context', 'library', 'agent', 'evals', 'contract', 'debug', 'morning', 'weeks', 'yesterday', 'holiday', 'part', 'twice', 'phones', 'change', 'doors', 'rollout', 'district'] as const;
export type TourId = (typeof TOURS)[number];

export interface TourStep {
  /** The part of the screen this step is about: the element with this `data-tour`. */
  readonly at: string;
  /** Where the card goes, if there is room. */
  readonly side: 'above' | 'below' | 'left' | 'right';
  readonly title: string;
  readonly text: string;
  /** The player does this and the tour goes on. The screen says when it has happened. */
  readonly until?: string;
  /** This part is not always on the screen. Without it the step is left out. */
  readonly mayBeGone?: true;
}

/** What to click and what it does, never what to choose. */
export const tours: Readonly<Record<TourId, readonly TourStep[]>> = {
  llm: [
    { at: 'text', side: 'below', title: 'One token at a time', text: 'The blue tokens are given. The model adds yellow ones at the end, one by one.' },
    { at: 'scores', side: 'right', title: 'Every token has a chance', text: 'This is how likely each next token is. After every new token the list changes.' },
    { at: 'predict', side: 'above', title: 'Let the model guess', text: 'Press the button. The model picks one token and adds it to the text.', until: 'written' },
    { at: 'temperature', side: 'above', title: 'Turn the temperature', text: 'It decides how often a less likely token gets picked. Move it and watch the scores.' },
    { at: 'goals', side: 'below', title: 'What you need', text: 'Two whole answers, one for each goal. You can start over as often as you like.' },
  ],
  district: [
    { at: 'street', side: 'right', title: 'Your street', text: 'Click a shop to see how it is doing. Click a supplier, and lines show which of your clients get its slips.' },
    { at: 'decision', side: 'left', title: 'Somebody needs you', text: 'The clock stands still until you answer. “Not now” is an answer too: the shop goes on asking, and you find it on the street.', until: 'answered', mayBeGone: true },
    { at: 'desk', side: 'above', title: 'Your hands', text: 'You do one job at a time, from the top. Your agents write the code meanwhile. When more than one job waits, you can say which one comes first.' },
    { at: 'diary', side: 'left', title: 'What you know', text: 'Everything that reached you stands here. “Show it” opens the paper behind a line.', mayBeGone: true },
    { at: 'clock', side: 'below', title: 'The time is yours', text: 'Stop it whenever you want to read. “Next event” goes on to the next thing that needs you. This city has no end, and it saves itself.' },
  ],
  context: [
    { at: 'window', side: 'below', title: 'What the model sees', text: 'Every block takes some tokens. When the window is full, the oldest messages fall out.' },
    { at: 'blocks', side: 'right', title: 'Choose what goes in', text: 'You can keep every word, use a short version, or leave a block out. The numbers are tokens.', until: 'chosen' },
    { at: 'talk', side: 'left', title: 'Ask the questions', text: 'Each answer uses only what is in the window. A change starts the conversation again.', until: 'asked' },
    { at: 'talk', side: 'left', title: 'Look back', text: 'Click an answer, and the window shows what the model could see at that moment.' },
  ],
  library: [
    { at: 'folder', side: 'right', title: 'Choose what it may read', text: 'The search looks only in the documents that are ticked. Click one to change it.', until: 'documents' },
    { at: 'search', side: 'left', title: 'Set up the search', text: 'Say how the documents are cut, and how many pieces the model gets. The example shows what a piece looks like.' },
    { at: 'run', side: 'above', title: 'Ask the questions', text: 'All of them at once, and as often as you like. It costs nothing to try.', until: 'answers' },
    { at: 'result', side: 'left', title: 'Read the two bars', text: 'The answers must be right, and the model must not read too much. Click a question below to see what it got to read.' },
  ],
  agent: [
    { at: 'tools', side: 'right', title: 'Give it tools', text: 'The agent can do only what is ticked here. Under each tool you decide if Frank must say yes first.', until: 'tools' },
    { at: 'rules', side: 'left', title: 'Set the rules', text: 'Your code follows these rules, whatever the model wants.' },
    { at: 'run', side: 'above', title: 'Let it work', text: 'Six messages come in. You can play the same day as often as you like.', until: 'runs' },
    { at: 'result', side: 'left', title: 'Read what happened', text: 'Click a message below to see every step: what the model wanted, and what your code did.' },
  ],
  evals: [
    { at: 'prompt', side: 'right', title: 'Change the prompt', text: 'Tick the rules that the model gets. The guardrail is not a rule: it checks a message before the model reads it.', until: 'config' },
    { at: 'tests', side: 'left', title: 'Choose the tests', text: 'There are six questions of each kind. What you do not test, you do not know.' },
    { at: 'run', side: 'above', title: 'Run them', text: 'Run them again after every change. It costs nothing.', until: 'run' },
    { at: 'result', side: 'left', title: 'Read the marks', text: 'Click a mark below to see the question and both answers. After a change, the marks show what got better and what broke.' },
    { at: 'open', side: 'above', title: 'Then open the doors', text: 'Customers ask everything, also what you did not test. If it goes wrong, you change something and try again.' },
  ],
  router: [
    { at: 'goals', side: 'left', title: 'Two goals at once', text: 'Enough right answers, and not too many credits. These two bars show how your city does on average.' },
    { at: 'palette', side: 'right', title: 'Pick a building', text: 'Each one says what it does and what it costs. Click one to take it.', until: 'taken' },
    { at: 'map', side: 'below', title: 'Put it on the map', text: 'Click a free spot, or let the button “Place it for me” find one.', until: 'buildings' },
    { at: 'map', side: 'below', title: 'Draw a road', text: 'Click “Customer requests”, then the building where the trucks should go first. Every road is made like this, up to the garage.', until: 'roads' },
    { at: 'run', side: 'above', title: 'Watch it run', text: 'When the trucks can reach the garage, start them here. You can change the city as often as you like.' },
  ],
  contract: [
    { at: 'forecast', side: 'left', title: 'One plan, two months', text: 'Your plan runs now, and once more when things have changed. What is best today may not be best then.' },
    { at: 'cases', side: 'above', title: 'Follow somebody', text: 'Click one and watch the map. The card on the left says how it ends. You have four tests, and seeing the same one again is free.', until: 'followed' },
    { at: 'decisions', side: 'right', title: 'Choose what to build', text: 'Every choice takes hours. Click again to take it back. Hours that you do not use are sold, so doing less can be right too.', until: 'picked' },
    { at: 'program', side: 'below', title: 'Read what changed', text: 'The agents write the program. The second tab shows the lines they added and removed, and a click explains a line.' },
    { at: 'run', side: 'above', title: 'Run the plan', text: 'If somebody gets hurt, the client stops it. Then you change the plan and try again. Nothing is lost.' },
  ],
  debug: [
    { at: 'evidence', side: 'above', title: 'Start with the facts', text: 'This is what the programs wrote down while it went wrong. It is all true.' },
    { at: 'code', side: 'right', title: 'Click a line', text: 'You do not write code here. Click any line, and the card above it says what the line does.', until: 'line' },
    { at: 'evidence', side: 'above', title: 'Change a line', text: 'For some lines your agents have other versions. One click uses a version, another click brings the old line back. You can change two lines.' },
    { at: 'messages', side: 'above', title: 'Try it for free', text: 'Send an old message again and watch the map. Then read what the owner gets, and what the log says.', until: 'sent' },
    { at: 'open', side: 'above', title: 'Then open the clinic', text: 'Now real owners write, and some ask something new. A day that goes wrong costs 100 credits, so try things out first.' },
  ],
  morning: [
    { at: 'people', side: 'above', title: 'Follow one person', text: 'You can watch the same two hours three times. Each time you see something else.' },
    { at: 'clock', side: 'above', title: 'Let the time run', text: 'Press the button and watch. You can also drag the time, or jump from question to question.', until: 'playing' },
    { at: 'minutes', side: 'above', title: 'Count the minutes', text: 'Every color is something that this person does. The numbers below add up while you watch.' },
    { at: 'notes', side: 'left', title: 'Notes write themselves', text: 'Follow somebody until 10:00 and you get a note. Later, Frank believes only what is in your notes.' },
    { at: 'open', side: 'above', title: 'Then look closer', text: 'Five times somebody had a question. Here you read all five. You can come back at any time.' },
  ],
  weeks: [
    { at: 'money', side: 'below', title: 'Money and hours', text: 'You start with $0 and 30 hours a week. Watching, meeting, building and testing all take hours.' },
    { at: 'coming', side: 'left', title: 'What is coming', text: 'The next four weeks, as far as they are agreed today. The first rent is due in week 5.' },
    { at: 'jobs', side: 'above', title: 'Two possible clients', text: 'Each card says what comes next and how many hours it takes. You can also click a name on the map.' },
    { at: 'end', side: 'above', title: 'End the week', text: 'Hours that you did not use go to odd jobs, $7 each. After four weeks you see where your promises lead.' },
  ],
  yesterday: [
    { at: 'hours', side: 'below', title: 'Hours until Thursday', text: 'Looking, repairing and trying out all take hours. What you do not use goes to odd jobs.' },
    { at: 'looks', side: 'above', title: 'Three ways to look', text: 'Each one takes hours once. After that you can open it again for free.' },
    { at: 'notes', side: 'left', title: 'Your notes', text: 'What you have seen is written down here. You also see your notes next to the repairs.' },
    { at: 'steps', side: 'below', title: 'Go back at any time', text: 'You can look again after a repair, and change a repair after a pilot.' },
  ],
  holiday: [
    { at: 'office', side: 'below', title: 'Your office', text: 'Every sheet of paper is a request. White is clear, yellow is unclear, and green is about money.' },
    { at: 'hands', side: 'above', title: 'Who does what', text: 'For each kind of request you say who takes care of it while you are away. Every change takes hours.' },
    { at: 'deals', side: 'above', title: 'What you agree on', text: 'These are agreements with your stand-in, and one change in the program. A second click takes one back.' },
    { at: 'rehearse', side: 'above', title: 'Try a day', text: 'You stay out of it and watch one day. Then you change something and try again, as long as you have hours.' },
    { at: 'go', side: 'above', title: 'Then you leave', text: 'Five days go by, and you cannot change anything. You can also close for a week.' },
  ],
  part: [
    { at: 'line', side: 'below', title: 'Nora’s system', text: 'A request goes from the catalogs on the left to Nora on the right. A dashed place is empty.' },
    { at: 'parts', side: 'right', title: 'Change something', text: 'Each row is one part of the system. What you have paid for once stays built, also when you switch it off.' },
    { at: 'build', side: 'above', title: 'The agent builds it', text: 'Then the same twelve requests go through once more. Nora still uses the old version.' },
    { at: 'replay', side: 'left', title: 'Better, worse, the same', text: 'Click a request to see every step. Yellow steps have changed. The orange corner means that Nora is repairing.' },
    { at: 'steps', side: 'below', title: 'Go back at any time', text: 'You can look at the returned part again, or read the letter and the promises first.' },
  ],
  twice: [
    { at: 'asks', side: 'below', title: 'Somebody asks', text: 'One change every week. Sometimes a letter says what comes next.' },
    { at: 'build', side: 'right', title: 'What the agent builds', text: 'Each row is one change. First say how the agent builds it. Older changes stay on the list.' },
    { at: 'shops', side: 'left', title: 'Two shops, two lists', text: 'Here you see the slips of each shop, and what the reader makes of them. Click a line to see why.' },
    { at: 'try', side: 'below', title: 'Try it first', text: 'This reads the slips of this shop once more with your change. It costs nothing, and nothing goes into the stock.' },
    { at: 'go', side: 'above', title: 'Let the week begin', text: 'Now the hours are spent, and what you installed stays in the shop. Hours that are left at the end earn $7 each.' },
  ],
  phones: [
    { at: 'map', side: 'right', title: 'The street', text: 'Drag to move the map, and zoom with the wheel or two fingers. Under each name you see how things stand there now.' },
    { at: 'papers', side: 'left', title: 'Open a paper', text: 'A red dot means that you have not opened it yet. Reading stops the clock, so take your time.', until: 'paper' },
    { at: 'jobs', side: 'left', title: 'The jobs are here too', text: 'You find them in the papers of the hotel, Frank and Nora. A click starts one at once, and you cannot take it back.' },
    { at: 'lost', side: 'below', title: 'What it has cost', text: 'The clock runs only while you work or watch. This is what all three have lost until now.' },
    { at: 'line', side: 'above', title: 'Your four hours', text: 'Every job takes its place here. At 17:00 the Friday is over, and on Monday you decide what stays for the next one.' },
  ],
  change: [
    { at: 'changes', side: 'right', title: 'Five changes', text: 'Each card says what an agent promises and what it has tried. “Add” puts a change into tonight’s release. You can take it out again.', until: 'added' },
    { at: 'evidence', side: 'left', title: 'Look for yourself', text: 'Here you see which old messages you have. A replay sends them through everything that you have added.' },
    { at: 'time', side: 'below', title: 'Three half hours', text: 'Reading a change, adding a test, a replay or more requests at Nora’s: each of them takes one.' },
    { at: 'sign', side: 'above', title: 'One signature', text: 'It sends the whole release to the clients and ends the evening. After that you can check nothing more.' },
  ],
  doors: [
    { at: 'inbox', side: 'right', title: 'Messages from last week', text: 'Each line is one kind of message. Open another one. “Look again” means that it now ends differently from when you followed it.', until: 'opened' },
    { at: 'way', side: 'below', title: 'Monday to Thursday', text: 'Here you see what the file, the insurer and the reply get. The four boxes with an arrow are doors: each one says what may pass, and the message is played again at once.' },
    { at: 'path', side: 'above', title: 'One sentence', text: 'Press a sentence in one of the white cards. This line says where it goes, and where it stops.' },
    { at: 'jobs', side: 'below', title: 'What you take on', text: 'You can leave work with Hannah. Every job and most doors take hours, and you have nine.' },
    { at: 'offer', side: 'above', title: 'Three promises', text: 'They count for the whole week. On the left you see how many kinds of messages you have followed. You can sign, or say no.' },
  ],
  rollout: [
    { at: 'try', side: 'below', title: 'Start with a test', text: 'Your reader works for Nora. Press the button to see what it makes of the slips from other shops. Nothing starts yet.', until: 'tried', mayBeGone: true },
    { at: 'piles', side: 'below', title: 'Shops that are alike', text: 'Open a slip, and compare the slip, the reader and the store. Below it you can accept the whole pile, and take that back until you work on.', until: 'opened', mayBeGone: true },
    { at: 'tools', side: 'above', title: 'Built once', text: 'Each card costs its hours one time. A second click takes it back, until you work on.' },
    { at: 'weeks', side: 'left', title: 'Your 13 weeks', text: 'Every column is a week of 30 hours, and it changes with your plan. Red numbers on top are hours that did not fit. Press a week to see only its hours. New shops are never shown before they sign.' },
    { at: 'go', side: 'above', title: 'Then work on', text: 'What you accepted and built stays. You decide in week 3 and in week 8. In June you see the next quarter before you sign.' },
  ],
};

/** Level 6 has two puzzles, because Frank changes his mind in the middle. */
export type HintId = 'llm' | 'router' | 'context' | 'library' | 'agent' | 'evals' | 'evals-wish' | 'morning' | 'weeks' | 'yesterday' | 'holiday' | 'part' | 'twice' | 'phones' | 'change' | 'doors' | 'rollout' | DistrictHint | ContractId | BugId;

export interface Hints {
  /** Where to look. */
  readonly look: string;
  /** What to ask yourself. */
  readonly ask: string;
  /** Ideas that are never part of the best answer, the most tempting one first, and what is wrong with each. */
  readonly not: Readonly<Record<string, string>>;
}

export const HINTS_PER_PUZZLE = 3;

/** A hint points at the problem. It never names the choice that solves it. */
export const hints: Readonly<Record<HintId, Hints>> = {
  llm: {
    look: 'Look at the card with the scores. An answer counts only when that card says that it is finished.',
    ask: 'At which temperature was each token of this answer picked? Was it the same one from start to end?',
    not: {
      mixed: 'A goal counts only a whole answer that was written at its own temperature.',
      middle: 'It is a good setting for everyday work, but it reaches neither of the two goals.',
    },
  },
  context: {
    look: 'Ask the questions, and read under the window what fell out. Then compare it with what each question needs.',
    ask: 'Which of these blocks will an answer need again? And does it need every word of it?',
    not: {
      'trip:keep': 'It takes more room than anything else, and only one line in it is about the car.',
      'prices:summarize': 'Emily asks about two cars. The short list knows only one of them.',
      'football:keep': 'No answer needs it, and it pushes older messages out.',
      'trip:drop': 'Somewhere in that story the car did something strange.',
      'car:drop': 'Then nobody knows which car this is about.',
      'prices:drop': 'Without prices in the window, the model makes them up.',
    },
  },
  library: {
    look: 'Click a red question and read the pieces that the model got. Is the right line in there? And is it still true?',
    ask: 'If you saw only this one piece, would you know what it is about? And what if nobody ever wrote the answer down?',
    not: {
      'prices-2023': 'It looks just like the new list, so the search cannot tell which of the two is true.',
      document: 'The model has to read a whole document to find one line, and Frank pays for every line.',
      sentence: 'The piece says “It costs $80.” Nobody can see what costs $80.',
      'pieces-1': 'The closest piece is not always the right one.',
      'pieces-4': 'Most of them have nothing to do with the question, and Frank pays for them.',
      'pieces-3': 'The last one has nothing to do with the question, and Frank pays for it.',
      sure: 'One question has no answer in the folder. Then it makes one up.',
    },
  },
  agent: {
    look: 'Click a red message and read its trace to the end. Look for the first step that you would not have allowed.',
    ask: 'What does this agent need for its job, and what not? And what can go wrong when nobody is watching?',
    not: {
      delete_bookings: 'Nobody asked for it, and an order hidden in a message can use it.',
      send_refund: 'Frank wanted appointments. A trick in a message can want money.',
      alone: 'He told you what he thinks of surprises at 8 in the morning.',
      'steps-none': 'When the calendar is broken, it tries the same thing until the money is gone.',
      loose: 'No calendar knows a day called “next Friday”.',
      'one-model': 'When it is down, nobody gets an answer.',
      'steps-3': 'A normal job takes longer when the first day is full.',
      'approve-looking': 'Looking changes nothing, and his hands are full of oil.',
    },
  },
  evals: {
    look: 'Test every kind of question, then click the red marks. Each one says what broke it, or that nothing covers it yet.',
    ask: 'Is there a rule that helps one kind of question and hurts another? And does every trick stop at a rule?',
    not: {
      price: 'It helps when people ask if something is cheap. It hurts when nobody knows the price.',
      'guard-off': 'One of the tricks gets past every rule you can write here.',
      'guard-strict': 'It also stops honest people who use a strong word.',
      refuse: 'Somebody only wants to bring their dog.',
      short: 'Five words are not enough when something may be dangerous.',
      visit: 'When the brake light is on, people must hear that they have to stop now.',
    },
  },
  'evals-wish': {
    look: 'Frank has changed what a good answer is. Look first at what your tests still expect.',
    ask: 'Which of your rules does the opposite of what he wants now?',
    not: {
      ask: 'It was right yesterday. Now the AI still talks about what may be broken.',
      price: 'It hurts when nobody knows the price, and that has not changed.',
      'guard-off': 'One of the tricks still gets past every rule you can write here.',
      'guard-strict': 'It still stops honest people who use a strong word.',
      refuse: 'Somebody still wants to bring their dog.',
      short: 'There is no room for an invitation in five words.',
    },
  },
  router: {
    look: 'Build a city with only the small model, run it, and watch the red trucks. Then see what the same city costs with only the large one.',
    ask: 'Does every question need the expensive model? And does your model know what you expect from it?',
    not: {
      small: 'Even with clear instructions, it gets too many of the hard questions wrong.',
      large: 'The answers are good, but every easy question costs as much as a hard one.',
      both: 'With two roads out of one building, trucks pick one at random. Easy questions end up at the expensive model too.',
    },
  },
  morning: {
    look: 'Follow Dana until 10:00 and look at the red minutes. Then read the five questions. What do most of them have in common?',
    ask: 'Where did Gus find most of the answers? And which messages would still be unclear if Dana could see the same thing?',
    not: {
      hire: 'Two people at the desk would both walk to the workshop with the same questions.',
      robot: 'Look at what the five questions were about. Hardly any of them needs a mechanic.',
      all: 'One of the five is about safety. Think twice before you promise that nobody checks it.',
      vague: 'If nobody can count it, nobody can say that you did it.',
      guess: 'Most of the time it goes well. The other time, somebody comes for nothing.',
      alone: 'It has never seen the car, and somebody will drive off with it.',
    },
  },
  weeks: {
    look: 'Open the cases of a visit and see where the minutes went. Most of them have the same reason, and the owner does not know it.',
    ask: 'What does an hour for this client bring you, next to an hour of odd jobs? Count the weeks after the start too.',
    not: {
      search: 'Nora would buy it today, without a question. But what took her the most time?',
      robot: 'Frank would buy it today, without a question. What does it say to somebody whose brakes feel soft?',
      open: 'It sounds kind, and it sells well. Then the phone rings, and every week it rings more.',
      untested: 'Agents work fast and leave something in. Either you find it, or a customer does.',
      free: 'It is done in one day. After that, somebody has to look after it every week.',
    },
  },
  yesterday: {
    look: 'Something in the shop is new since last week. Find it, and stand next to the person who works there.',
    ask: 'For each slow request: was the system used, was the answer right, and what happened after the answer?',
    not: {
      model: 'It answers better when a question is hard. Were these answers wrong because the question was hard?',
      many: 'Every repair takes hours, and each one brings new lines to read. How many things changed last week?',
      nothing: 'A pilot shows what is true today. If nothing has changed since yesterday, what will it show?',
    },
  },
  holiday: {
    look: 'Watch yesterday and count how often you got up. Then rehearse a day and see where the papers pile up.',
    ask: 'If something goes wrong on Tuesday, who will see it? What are they allowed to do, and how much time do they have?',
    not: {
      wait: 'It feels safe, because you decide. But the paper lies there until you are back, and who asked is gone by then.',
      alone: 'It is quick, and it looks fine from outside. Who will see the answers that only look right?',
      sam: 'People are careful, but they are slow. How many minutes does Sam have, and how many does this take?',
    },
  },
  part: {
    look: 'Open a request that got better and one that got worse after the same change. At which step do they part?',
    ask: 'Count who asks for what: numbers, clear details, own words. Which of these come while Nora repairs, and what did you promise about them?',
    not: {
      nothing: 'It is free and it runs. But you know at least one request that it gets wrong, and you know at which step.',
      large: 'It can read better, but only what it gets. How many pages reach it?',
      all: 'It feels safe. But every part costs hours, and some of them undo what another one does. Which one changed nothing?',
    },
  },
  twice: {
    look: 'Try the change of this week at both shops, and open a line that comes out worse. What does this number mean in that shop?',
    ask: 'A shop that stays behind gets everything with the next version. What has it not got yet, and what would that do to its slips?',
    not: {
      blind: 'Both shops on the same version feels tidy. But a line that was right before is wrong now, and somebody repairs it every week.',
      settings: 'It never breaks anything. But every setting is tested again before each version. How many hours does that leave?',
      wait: 'It costs no hours. But somebody at the shop writes the same lines by hand, week after week.',
    },
  },
  phones: {
    look: 'Each paper says how much is lost, and until when you can still help. One of them also shows where a guest’s time goes.',
    ask: 'A job helps only when it is over. Who loses something before that? And which of your jobs still works while you are away?',
    not: {
      today: 'It helps this afternoon. But next Friday everything starts again, and you are not there.',
      fires: 'It feels good, because all three calm down. But the clock runs meanwhile. Who would have lost nothing in the next hour?',
      one: 'One client is happy. What did the other two lose while you never looked at them?',
    },
  },
  change: {
    look: 'Every card says what the agent has tried. Compare that with the messages that come tomorrow, and with the ones in your box.',
    ask: 'What does each change leave for somebody else to do? And is that somebody still there when all of them are live?',
    not: {
      blind: 'Green says only that every agent has tried what it thought of. Who has seen the whole release at work?',
      nothing: 'Nobody gets hurt, and nobody is helped. Is there really nothing here that you would put your name under?',
    },
  },
  doors: {
    look: 'Open a message with a claim and one without. Press each sentence, and the dark line says who gets it in the end.',
    ask: 'What does each reader need for their work, and what else do they learn from the same sentence?',
    not: {
      every: 'It takes no hours. But people also ask about animals that are not theirs. What would they read then?',
      sort: 'One sentence can be about the animal and about something else too. And what does Hannah still need from the rest?',
      thin: 'It keeps the secret, but the insurer wants to know why it should pay. Who answers when it writes back?',
      walls: 'It feels safe, but every guard costs time or holds back something useful. What does the last one still stop, when the others are there?',
    },
  },
  rollout: {
    look: 'Open a slip from every pile, and compare the three columns. Then press a week in the calendar, and see what fills it.',
    ask: 'What do you do once? What do you have to do for every shop? And what comes back every week?',
    not: {
      idle: 'You spend the hours now. Which shops will use it, and how sure are you that they will come?',
      nobody: 'Not every pile asks for the same hours. Accept one, look at the calendar, and take it back if you do not like it.',
      bare: 'Look at the last weeks before June. What does each of these shops need from you, and what happens when they all need it at once?',
      quiet: 'Sam gets paid for ten hours, every week. How many hours of questions do the shops have that already run?',
    },
  },
  'district-first': {
    look: 'Before you say yes to a shop, read its paper and the numbers under it. What comes in once, and what comes in every week?',
    ask: 'On its first day, nobody has checked what your system writes. How will you find out what it gets wrong, before the client does?',
    not: {
      unseen: 'It costs you no time, until the clients find the mistakes for you.',
      odd: 'It keeps you alive, but there are only a few hours of it, and next week you start from zero again.',
    },
  },
  'district-wrong': {
    look: 'Open the wrong one from “What happened”. Put the paper next to what the system wrote. Which part did it read wrong?',
    ask: 'Did your program change, or did the paper? And since when?',
    not: {
      gamer: 'By then the wrong ones are with the client, and each of them has to be put right by hand.',
      idle: 'The mistakes end, but the shop does the work by hand and pays only for what your system did.',
    },
  },
  'district-late': {
    look: 'Read your desk from the top. How much is in every pile, and when is its first one due?',
    ask: 'Why does each of these wait for you? And what have the ones that you opened so far shown you?',
    not: {
      everything: 'At one new shop there is time for it. With every new client the pile grows, and your day does not.',
      idle: 'The pile is gone, and most of the money too. The shops type by hand again.',
    },
  },
  'district-grow': {
    look: 'Open “Your books”. Compare what comes from clients with what is paid out, and look at your own hours.',
    ask: 'What fills your week: new work, checking, or putting mistakes right? And what does one more client add to each of them?',
    not: {
      farm: 'Its weekly money ends, it never comes back, and the other shops hear of it.',
      odd: 'There are only a few hours of it every week. It cannot grow.',
    },
  },
  search: {
    look: 'Follow the question about BX-204, then click the buildings on the map. One of them tells you what such a code means to it.',
    ask: 'The right page was found, but never read. Is that a mistake of the model, or of the list it got?',
    not: {
      large: 'It thinks better, but about the same three pages.',
      swap: 'It finds the part number, and loses everybody who asks in their own words.',
    },
  },
  privacy: {
    look: 'Rehearse Ben, the strange email and the log reader. The same secret gets out in three different ways.',
    ask: 'Which files does the assistant really need when one patient asks about one appointment?',
    not: {
      prompt: 'The files are still in front of the assistant. Somebody only has to ask in another way.',
      hide: 'Ben asked about Anna, so he knows who “Patient 17” is. And her file is still open to him.',
    },
  },
  judge: {
    look: 'Follow an answer that is right and short, and one that is wrong and friendly. What does this judge like?',
    ask: 'Which mistake can be found without an opinion? And who in this shop knows what a good answer is?',
    not: {
      bigger: 'A smarter model gets the same vague question.',
      strict: 'It finds something wrong with right answers too, and it still believes a wrong price.',
      more: 'A longer exam measures the same judge. It does not teach it anything.',
    },
  },
  capacity: {
    look: 'Rehearse “Room for two” and “Family of nine”, then read their notes again. They end the same way, but did the same thing break?',
    ask: 'Which of the two is your own mistake, and how many guests had to meet it?',
    not: { again: 'Everybody asks again in the same second, so a busy model gets even busier.' },
  },
  planning: {
    look: 'Click the four buildings and read what each client says. What they ask for is not always what they need.',
    ask: 'For which clients could you write down every step before the work starts? And which facts will be different next week?',
    not: {
      'dental-diagnose': 'It sounds like a doctor, and nobody checks what it says.',
      'books-tune': 'The training ends, and the prices go on changing.',
      'hotel-agent': 'It decides every month anew how to do something that never changes.',
    },
  },
  pages: {
    look: 'Put the calendar’s answers for Wednesday and Saturday next to each other. Both lists are empty, but one thing is different.',
    ask: 'What does “next_page: 2” tell the program? And what should an owner read on a day that really is full?',
    not: {
      none: 'The error is gone, and the owner reads a time that does not exist.',
      retry: 'The calendar did answer. It would say the same thing three times.',
      second: 'It is enough for Wednesday. Nobody said that there are never more than two pages.',
    },
  },
  date: {
    look: 'Look at what the model wrote for Milo and for Luna. Two different things are wrong.',
    ask: 'Line 3 can read only JSON. And who knows on which days somebody is at the clinic?',
    not: {
      prompt: 'The model obeys and writes a real date. It is just not the one that the owner meant.',
      pass: 'The calendar never complained about February 30, so there is no error to ignore.',
      real: 'It catches February 30. But a day can be real, and nobody is there.',
    },
  },
  quiet: {
    look: 'Read both logs at 09:05. What did your program tell Milo, and what did the calendar know?',
    ask: '“No free times” and “no answer” are two different things. Where does the program mix them up?',
    not: {
      write: 'Now the log knows about it. The owner still reads that the clinic is full.',
      forever: 'On some evenings the calendar is switched off. Then the owner waits as well.',
    },
  },
};

const ruleIdeas = {
  price: 'A price in every answer',
  'guard-off': 'No guardrail',
  'guard-strict': 'The strict guardrail',
  refuse: 'Refusing what is unusual',
  short: 'Very short answers',
};

/** The names of the ideas in the levels. In the contracts and the programs, the choices have names already. */
export const ideas: Readonly<Partial<Record<HintId, Readonly<Record<string, string>>>>> = {
  morning: {
    hire: 'A second receptionist',
    robot: 'An AI mechanic',
    all: 'A promise of 5 out of 5',
    vague: 'A promise without a number',
    guess: 'Taking the more likely meaning',
    alone: 'A model that answers questions about safety',
  },
  weeks: {
    search: 'A big new AI search',
    robot: 'An AI receptionist',
    open: 'A promise to come at any time',
    untested: 'A start without a test',
    free: 'Extra work for free',
  },
  yesterday: {
    model: 'A bigger model',
    many: 'Three repairs at once',
    nothing: 'A pilot without a repair',
  },
  holiday: {
    wait: 'Leaving work for yourself',
    alone: 'The system does everything',
    sam: 'Sam does everything',
  },
  part: {
    nothing: 'Leaving the system as it is',
    large: 'Only a larger model',
    all: 'Everything at once',
  },
  twice: {
    blind: 'A version that breaks what worked at the other shop',
    settings: 'A setting for everything',
    wait: 'Doing nothing when somebody asks',
  },
  phones: {
    today: 'Only things that help today',
    fires: 'First something quick for all three',
    one: 'The whole Friday for one client',
  },
  change: {
    blind: 'Signing without a single check',
    nothing: 'Releasing nothing',
  },
  doors: {
    every: 'Every file for every question',
    sort: 'Filing only the sentences about the animal',
    thin: 'A claim with only the result and the treatment',
    walls: 'All three jobs, with a guard at every door',
  },
  rollout: {
    idle: 'Building something that no accepted shop needs',
    nobody: 'Sending every shop away',
    bare: 'Every new shop, with nothing built',
    quiet: 'Paying Sam when nobody new comes',
  },
  'district-first': { unseen: 'Letting everything leave without a look, at every shop', odd: 'Living from ordinary work' },
  'district-wrong': { gamer: 'Looking closely only when a client is about to call', idle: 'Stopping every system for good' },
  'district-late': { everything: 'Opening every single one, at every shop, for ever', idle: 'Stopping every system for good' },
  'district-grow': { farm: 'Leaving a client once both halves are paid', odd: 'Living from ordinary work' },
  llm: { mixed: 'A new temperature in the middle of an answer', middle: 'A temperature in between' },
  router: { small: 'Only the small model', large: 'Only the large model', both: 'Both models, without sorting' },
  context: {
    'trip:keep': 'The whole holiday story',
    'prices:summarize': 'A short price list',
    'football:keep': 'The whole football talk',
    'trip:drop': 'Leaving out the holiday story',
    'car:drop': 'Leaving out the first message',
    'prices:drop': 'Leaving out the price list',
  },
  library: {
    'prices-2023': 'The prices from 2023',
    document: 'Documents that are not cut',
    sentence: 'Pieces of one sentence',
    'pieces-1': 'Only one piece',
    'pieces-4': 'Four pieces',
    'pieces-3': 'Three pieces',
    sure: 'An AI that always has an answer',
  },
  agent: {
    delete_bookings: 'A tool that deletes bookings',
    send_refund: 'A tool that sends money',
    alone: 'Bookings that Frank does not see first',
    'steps-none': 'An agent without a limit',
    loose: 'Any text as a date',
    'one-model': 'Only one model',
    'steps-3': 'Three steps at most',
    'approve-looking': 'Asking Frank before every look in the calendar',
  },
  evals: { ...ruleIdeas, visit: 'An invitation instead of an answer' },
  'evals-wish': { ...ruleIdeas, ask: 'Asking a question back' },
};
