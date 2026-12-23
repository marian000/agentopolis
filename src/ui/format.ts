export const percent = (share: number) => `${(share * 100).toFixed(1)}%`;

export const credits = (amount: number) => {
  const text = Number.isInteger(amount) ? String(amount) : amount.toFixed(1);
  return `${text} ${text === '1' ? 'credit' : 'credits'}`;
};

/** Credits with a real minus sign. */
export const signed = (amount: number) => amount.toLocaleString('en-US').replace('-', '−');
