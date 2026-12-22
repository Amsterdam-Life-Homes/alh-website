import type { Category } from './sections';

// The one service that fits an article, linked once at the end of its text.
export function serviceFor(slug: string, category: Category) {
  if (/mortgage|buying|appraisal|foundation|housing-market/.test(slug)) {
    return { lead: 'Thinking about buying? See', label: 'how we help expats buy a home in Amsterdam', href: '/buying' };
  }
  if (/letting|landlord/.test(slug)) {
    return { lead: 'Do you own a home here? See', label: 'how we let and manage property in Amsterdam', href: '/letting' };
  }
  if (category === 'Finance & Work' && /career|job|work|industr|business/.test(slug)) {
    return { lead: 'Moving for work, or moving your team? See', label: 'how we house relocating employees in Amsterdam', href: '/b2b' };
  }
  return { lead: 'Still looking for a home? See', label: 'how we help expats rent a home in Amsterdam', href: '/renting' };
}
