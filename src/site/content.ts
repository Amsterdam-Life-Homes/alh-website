// All copy of the site, with the shared facts filled in. A figure or fee that
// appears in more than one place is written as {{name}} in pages.json and
// shell.json and lives once in facts.json: change it there and it changes in the
// text, the form hints, the page descriptions and the FAQ data for search.
import facts from './facts.json';
import pagesRaw from './pages.json';
import shellRaw from './shell.json';

const fill = <T,>(raw: T): T =>
  JSON.parse(JSON.stringify(raw).replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = (facts as Record<string, string>)[key];
    if (value === undefined) throw new Error(`Unknown fact "${key}": add it to src/site/facts.json`);
    return JSON.stringify(value).slice(1, -1);
  }));

export { facts };
export const pages = fill(pagesRaw);
export const shell = fill(shellRaw);
