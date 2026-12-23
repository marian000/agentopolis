import type { BuildingKind } from '../sim/city';
import { MODELS } from '../sim/quality';

export interface BuildingInfo {
  readonly name: string;
  readonly nickname: string;
  readonly explanation: string;
  readonly price: string;
}

const perRequest = (credits: number) => `${credits} ${credits === 1 ? 'credit' : 'credits'} each`;

export const buildingInfo: Readonly<Record<BuildingKind, BuildingInfo>> = {
  requests: {
    name: 'Customer requests',
    nickname: 'Where trucks start',
    explanation: 'Every truck carries one message.',
    price: '',
  },
  client: {
    name: 'Costel’s Garage',
    nickname: 'Where trucks end',
    explanation: 'The customer gets the answer here.',
    price: '',
  },
  'small-model': {
    name: 'Small model',
    nickname: 'Fast and cheap',
    explanation: 'Gets hard questions wrong more often.',
    price: perRequest(MODELS['small-model'].cost),
  },
  'large-model': {
    name: 'Large model',
    nickname: 'Smarter',
    explanation: 'Better answers, but it costs a lot.',
    price: perRequest(MODELS['large-model'].cost),
  },
  router: {
    name: 'Router',
    nickname: 'Traffic control',
    explanation: 'Sends easy requests to the cheapest model and hard ones to the smartest.',
    price: 'free here',
  },
  'system-prompt': {
    name: 'System prompt',
    nickname: 'Standing instructions',
    explanation: 'Tells the model how to answer. Must come before the model.',
    price: '+10 points',
  },
};
