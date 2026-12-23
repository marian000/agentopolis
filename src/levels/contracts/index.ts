import { capacityContract } from './capacity';
import type { Contract, ContractId } from './contract';
import { judgeContract } from './judge';
import { planningContract } from './planning';
import { privacyContract } from './privacy';
import { searchContract } from './search';

export const contracts: Readonly<Record<ContractId, Contract>> = {
  search: searchContract,
  privacy: privacyContract,
  judge: judgeContract,
  capacity: capacityContract,
  planning: planningContract,
};
