// What a landlord keeps of the rent. Used on the server for the first picture and
// in the browser while the sliders move, so both always give the same answer.
export interface Amounts {
  rent: number; months: number; mortgage: number; vve: number; other: number; manage: boolean;
  box3?: boolean; woz?: number; debt?: number; partner?: boolean; temporary?: boolean;
}
export interface Box3Rates { assets: number; debt: number; rate: number; exempt: number; threshold: number }

// The part of the WOZ value that counts for a let home, by yearly rent as a percentage
// of that value. Source: Belastingdienst, "Tabel waarde verhuurde of verpachte woning".
const WOZ_SHARE: [number, number][] = [[1, 73], [2, 79], [3, 84], [4, 90], [5, 95]];

/**
 * Box 3 for one year with the fixed returns of the Belastingdienst, for someone whose only
 * box 3 asset is this home. The rates are in facts.json and change every January.
 */
export function box3Tax(a: Amounts, r: Box3Rates) {
  const woz = a.woz ?? 0;
  const people = a.partner ? 2 : 1;
  const rentShare = woz > 0 ? (a.rent * 1200) / woz : 0;
  const share = a.temporary ? 100 : (WOZ_SHARE.find(([max]) => rentShare <= max)?.[1] ?? 100);
  const value = (woz * share) / 100;
  const debt = Math.max(0, (a.debt ?? 0) - r.threshold * people);
  const base = value - debt;
  if (base <= 0) return 0;
  const gain = Math.max(0, (value * r.assets - debt * r.debt) / 100);
  return Math.round((gain * (Math.max(0, base - r.exempt * people) / base) * r.rate) / 100);
}

/** All amounts per year, except perMonth, before and need. `percent` is our fee with VAT in it. */
export function landlordSums(a: Amounts, percent: number, rates: Box3Rates) {
  const income = a.rent * a.months;
  const fee = a.manage ? Math.round((income * percent) / 100) : 0;
  const mortgage = a.mortgage * 12;
  const vve = a.vve * 12;
  const tax = a.box3 ? box3Tax(a, rates) : 0;
  const costs = mortgage + vve + a.other + tax;
  const left = income - fee - costs;
  const share = a.manage ? 1 - percent / 100 : 1;
  return { income, fee, mortgage, vve, other: a.other, tax, left, perMonth: Math.round(left / 12), before: Math.round((left + tax) / 12), need: a.months > 0 ? Math.ceil(costs / (a.months * share)) : 0 };
}

/** Our way of writing amounts: €2500 and €80.000. */
export const money = (n: number) => {
  const v = String(Math.abs(Math.round(n)));
  return '€' + (v.length > 4 ? v.replace(/\B(?=(\d{3})+$)/g, '.') : v);
};
