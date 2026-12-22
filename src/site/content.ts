// All copy of the site, with the shared facts filled in. A figure or fee that
// appears in more than one place is written as {{name}} in pages.json and
// shell.json and lives once in facts.json: change it there and it changes in the
// text, the form hints, the page descriptions and the FAQ data for search.
import factsRaw from './facts.json';
import pagesRaw from './pages.json';
import shellRaw from './shell.json';

// The example of our fee follows from the minimum rent: one month plus 21% VAT.
const rent = Number(factsRaw.minRent.replace(/\D/g, ''));
const facts = { ...factsRaw, feeExample: `€${Math.round(rent * 1.21)}` };

const fill = <T,>(raw: T): T =>
  JSON.parse(JSON.stringify(raw).replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = (facts as Record<string, string>)[key];
    if (value === undefined) throw new Error(`Unknown fact "${key}": add it to src/site/facts.json`);
    return JSON.stringify(value).slice(1, -1);
  }));

export { facts };
export const pages = fill(pagesRaw);
export const shell = fill(shellRaw);
