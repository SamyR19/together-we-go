import type { Expense, ExpenseShare } from '@/domain/types';

/**
 * EXPENSE SERVICE
 * Splits costs and figures out who owes whom.
 * All math is done in CENTS (whole numbers) so we never get rounding
 * errors like 0.1 + 0.2 = 0.30000000000000004.
 */

export const toCents = (dollars: number) => Math.round(dollars * 100);
export const toDollars = (cents: number) => cents / 100;

export function formatMoney(amount: number, currency = 'USD'): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const symbol = currency === 'USD' ? '$' : `${currency} `;
  return `${sign}${symbol}${abs.toFixed(2).replace(/\.00$/, '')}`;
}

/**
 * Split evenly. Leftover cents go to the first people in the list,
 * so $10 split 3 ways is $3.34, $3.33, $3.33 (adds up exactly).
 */
export function splitEqual(amount: number, userIds: string[]): ExpenseShare[] {
  if (userIds.length === 0) throw new Error('Pick at least one person to split with.');
  const total = toCents(amount);
  const base = Math.floor(total / userIds.length);
  let leftover = total - base * userIds.length;
  return userIds.map((userId) => {
    const extra = leftover > 0 ? 1 : 0;
    leftover -= extra;
    return { userId, amount: toDollars(base + extra), settled: false };
  });
}

/** Do the custom shares add up to the total? */
export function sharesMatchTotal(amount: number, shares: { amount: number }[]): boolean {
  return shares.reduce((sum, s) => sum + toCents(s.amount), 0) === toCents(amount);
}

/**
 * Net balance per person: positive means the group owes them money,
 * negative means they owe the group.
 */
export function balances(expenses: Expense[]): Record<string, number> {
  const cents: Record<string, number> = {};
  for (const e of expenses) {
    for (const s of e.shares) {
      if (s.settled || s.userId === e.payerId) continue;
      cents[e.payerId] = (cents[e.payerId] ?? 0) + toCents(s.amount);
      cents[s.userId] = (cents[s.userId] ?? 0) - toCents(s.amount);
    }
  }
  return Object.fromEntries(Object.entries(cents).map(([k, v]) => [k, toDollars(v)]));
}

export type Transfer = { from: string; to: string; amount: number };

/**
 * The fewest payments to settle everyone up. Greedy method: the person
 * who owes the most pays the person who is owed the most, repeat.
 */
export function settleUp(balance: Record<string, number>): Transfer[] {
  const debtors = Object.entries(balance)
    .filter(([, v]) => v < 0)
    .map(([id, v]) => ({ id, cents: -toCents(v) }))
    .sort((a, b) => b.cents - a.cents);
  const creditors = Object.entries(balance)
    .filter(([, v]) => v > 0)
    .map(([id, v]) => ({ id, cents: toCents(v) }))
    .sort((a, b) => b.cents - a.cents);

  const out: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].cents, creditors[j].cents);
    if (pay > 0) out.push({ from: debtors[i].id, to: creditors[j].id, amount: toDollars(pay) });
    debtors[i].cents -= pay;
    creditors[j].cents -= pay;
    if (debtors[i].cents === 0) i++;
    if (creditors[j].cents === 0) j++;
  }
  return out;
}

export function tripTotal(expenses: Expense[]): number {
  return toDollars(expenses.reduce((sum, e) => sum + toCents(e.amount), 0));
}
