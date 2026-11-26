// Old Detailing page → /services#detailing. On demand so it matches with or without the trailing slash (one 301 hop).
import type { APIRoute } from 'astro';
export const prerender = false;
export const GET: APIRoute = () => new Response(null, { status: 301, headers: { Location: '/services#detailing', 'Cache-Control': 'public, max-age=86400' } });
