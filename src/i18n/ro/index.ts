import { codex } from './codex';
import { contracts } from './contracts';
import { debug } from './debug';
import { frank } from './frank';
import { help } from './help';
import { levels } from './levels';
import { live } from './live';
import { morning } from './morning';
import { construction } from './construction';
import { pilot } from './pilot';
import { brightwater } from './brightwater';
import { career } from './career';
import { redwood } from './redwood';
import { keystone } from './keystone';
import { bluebird } from './bluebird';
import { cedar } from './cedar';
import { fairview } from './fairview';
import { harbor } from './harbor';
import { westbridge } from './westbridge';
import { sites } from './sites';
import { summit } from './summit';
import { northline } from './northline';
import { part } from './part';
import { quarter } from './quarter';
import { road } from './road';
import { same } from './same';
import { screens } from './screens';
import { change } from './change';
import { district } from './district';
import { doors } from './doors';
import { phones } from './phones';
import { rollout } from './rollout';
import { twice } from './twice';
import { weeks } from './weeks';
import { words } from './words';
import { holiday } from './holiday';
import { yesterday } from './yesterday';
import type { Dictionary } from '../translate';

/** Romanian. Terms from AI and programming stay in English. */
const dictionary: Dictionary = {
  ...Object.fromEntries(same.map((text) => [text, text])),
  ...codex,
  ...contracts,
  ...debug,
  ...frank,
  ...help,
  ...levels,
  ...live,
  ...morning,
  ...part,
  ...quarter,
  ...road,
  ...screens,
  ...weeks,
  ...words,
  ...yesterday,
  ...holiday,
  ...twice,
  ...rollout,
  ...northline,
  ...sites,
  ...construction,
  ...pilot,
  ...brightwater,
  ...redwood,
  ...summit,
  ...keystone,
  ...westbridge,
  ...bluebird,
  ...harbor,
  ...cedar,
  ...fairview,
  ...career,
  ...phones,
  ...change,
  ...district,
  ...doors,
};
export default dictionary;
