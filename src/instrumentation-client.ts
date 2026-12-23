import { initBotId } from 'botid/client/core';

// The invisible captcha for the forms. Every address here is checked in readBody
// (src/lib/leads.ts), and the level must be the same in both places.
const advancedOptions = { checkLevel: 'basic' as const };
initBotId({
  protect: [
    { path: '/api/lead', method: 'POST', advancedOptions },
    { path: '/api/subscribe', method: 'POST', advancedOptions },
    { path: '/api/feedback', method: 'POST', advancedOptions },
  ],
});
