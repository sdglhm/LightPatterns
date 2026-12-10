import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { pageUrl } from '../lib/seo';

export const prerender = true;

function escapeXml(value: string) {
	return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export const GET: APIRoute = async () => {
	const patterns = (await getCollection('patterns', ({ data }) => data.status === 'published')).sort(
		(a, b) => a.data.order - b.data.order,
	);
	const latest = patterns.reduce((day, pattern) => {
		const next = pattern.data.updated ?? pattern.data.created;
		return next > day ? next : day;
	}, '1970-01-01');
	const pages = [
		{ path: '/', lastmod: latest },
		{ path: '/patterns', lastmod: latest },
		{ path: '/about', lastmod: latest },
		{ path: '/contribute', lastmod: latest },
		...patterns.map((pattern) => ({
			path: `/patterns/${pattern.id}`,
			lastmod: pattern.data.updated ?? pattern.data.created,
		})),
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
	.map(
		(page) =>
			`  <url><loc>${escapeXml(pageUrl(page.path))}</loc><lastmod>${page.lastmod}</lastmod></url>`,
	)
	.join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
};
