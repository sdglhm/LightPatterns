import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config';

export const prerender = true;

export const GET: APIRoute = async () => {
	const patterns = await getCollection('patterns', ({ data }) => data.status === 'published');
	const paths = [
		'/',
		'/patterns',
		'/about',
		'/contribute',
		...patterns.map((pattern) => `/patterns/${pattern.id}`),
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${site.url}${path === '/' ? '/' : path}</loc></url>`).join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
};
