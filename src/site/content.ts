// All copy of the site, with the shared facts filled in. A figure or fee that
// appears in more than one place is written as {{name}} in pages.json and
// shell.json and lives once in facts.json: change it there and it changes in the
// text, the form hints, the page descriptions and the FAQ data for search.
import factsRaw from './facts.json';
import pagesRaw from './pages.json';
import shellRaw from './shell.json';

// The examples follow from the minimum rent and 21% VAT. Renting: one month plus
// VAT. Management: a percentage with the VAT already in it, also shown without.
const VAT = 1.21;
const rent = Number(factsRaw.minRent.replace(/\D/g, ''));
const percent = parseFloat(factsRaw.manageFee);
const setup = Number(factsRaw.manageSetup.replace(/\D/g, ''));
const euro = (n: number) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
const manage = (rent * percent) / 100;
const facts = {
  ...factsRaw,
  feeExample: euro(Math.round(rent * VAT)),
  manageFeeEx: `${(percent / VAT).toFixed(2)}%`,
  manageFeeExNl: `${(percent / VAT).toFixed(2).replace('.', ',')}%`,
  manageExample: euro(manage),
  manageExampleEx: euro(manage / VAT),
  manageExampleVat: euro(manage - manage / VAT),
  manageSetupEx: euro(setup / VAT),
  googleScoreNl: factsRaw.googleScore.replace('.', ','),
  box3AssetsNl: factsRaw.box3Assets.replace('.', ','),
  box3DebtNl: factsRaw.box3Debt.replace('.', ','),
};

const fill = <T,>(raw: T): T =>
  JSON.parse(JSON.stringify(raw).replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = (facts as Record<string, string>)[key];
    if (value === undefined) throw new Error(`Unknown fact "${key}": add it to src/site/facts.json`);
    return JSON.stringify(value).slice(1, -1);
  }));

export { facts };
export const pages = fill(pagesRaw);
export const shell = fill(shellRaw);
