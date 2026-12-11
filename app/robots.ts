import { SITE } from '@/lib/db';
export default function robots() { return { rules: { userAgent: '*', disallow: '/admin' }, sitemap: `${SITE}/sitemap.xml` }; }
