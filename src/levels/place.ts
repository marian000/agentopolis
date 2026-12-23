import type { Contract } from './contracts/contract';

/** What the map of one client needs to know. A contract has all of it, and so do the incident, the deal and the firm. */
export type Place = Pick<Contract, 'client' | 'buildings' | 'shop' | 'office' | 'portrait'>;
