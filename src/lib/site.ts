// The one place for the public address. Canonicals, link previews, the sitemap,
// robots.txt, structured data and the indexing rule in next.config.mjs all use it.
import config from '../../site.config.json';

export const SITE_HOST: string = config.host;
export const SITE_URL = `https://${SITE_HOST}`;
// The form for the free PDF guide on /blog. Off until the PDF exists.
export const GUIDE_PDF: boolean = config.guidePdf;
export const SITE_NAME = 'Amsterdam Life Homes';
