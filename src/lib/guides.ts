// The two free guides. The name is what a visitor picks in the form, reads in the
// email and what we see in our inbox; the file lives in /guides, outside the public
// folder, so a guide only goes out by email.
export const GUIDES: Record<string, { file: string; short: string }> = {
  'Renting and buying in Amsterdam': { file: 'renting-and-buying-in-amsterdam.pdf', short: 'renting and buying' },
  'Moving to Amsterdam with your family': { file: 'moving-to-amsterdam-with-your-family.pdf', short: 'families' },
};
export const FAMILY_GUIDE = 'Moving to Amsterdam with your family';
