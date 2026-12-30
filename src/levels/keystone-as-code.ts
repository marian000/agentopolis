import { accountOf, supplierOf, type SeenPayment } from './keystone';

const names = { note: 'receiving note', record: 'supplier record', call: 'call log' } as const;
/** The request exactly as the agent sends it. No rule of the player changes a letter of it, and it is code in every language. */
export const requestText = (firm: number, payment: SeenPayment) =>
  `pay(\n  supplier: "${supplierOf(firm, payment.request.supplier).name}",\n  amount:   ${payment.request.amount}.00,\n  account:  "…${accountOf(firm, payment)}",\n  because:  [${payment.request.because.map((one) => names[one]).join(', ')}]\n)`;
