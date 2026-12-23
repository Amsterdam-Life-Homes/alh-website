// What a landlord keeps of the rent. Used on the server for the first picture and
// in the browser while the sliders move, so both always give the same answer.
export interface Amounts { rent: number; months: number; mortgage: number; vve: number; other: number; manage: boolean }

/** All amounts per year, except perMonth and need. `percent` is our fee with VAT in it. */
export function landlordSums(a: Amounts, percent: number) {
  const income = a.rent * a.months;
  const fee = a.manage ? Math.round((income * percent) / 100) : 0;
  const mortgage = a.mortgage * 12;
  const vve = a.vve * 12;
  const costs = mortgage + vve + a.other;
  const left = income - fee - costs;
  const share = a.manage ? 1 - percent / 100 : 1;
  return { income, fee, mortgage, vve, other: a.other, left, perMonth: Math.round(left / 12), need: a.months > 0 ? Math.ceil(costs / (a.months * share)) : 0 };
}

/** Our way of writing amounts: €2500 and €80.000. */
export const money = (n: number) => {
  const v = String(Math.abs(Math.round(n)));
  return '€' + (v.length > 4 ? v.replace(/\B(?=(\d{3})+$)/g, '.') : v);
};
