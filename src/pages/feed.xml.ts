import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config';
import { pageUrl } from '../lib/seo';

export const prerender = true;

function escapeXml(value: string) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function stamp(day: string) {
	return `${day}T00:00:00Z`;
}

export const GET: APIRoute = async () => {
	const patterns = (await getCollection('patterns', ({ data }) => data.status === 'published')).sort(
		(a, b) => a.data.order - b.data.order,
	);
	const updated = patterns.reduce((latest, pattern) => {
		const day = pattern.data.updated ?? pattern.data.created;
		return day > latest ? day : latest;
	}, '1970-01-01');
	const entries = patterns
		.map((pattern) => {
			const url = pageUrl(`/patterns/${pattern.id}`);
			const day = pattern.data.updated ?? pattern.data.created;
			return `  <entry>
    <title>${escapeXml(pattern.data.title)}</title>
    <link href="${url}"/>
    <id>${url}</id>
    <updated>${stamp(day)}</updated>
    <published>${stamp(pattern.data.created)}</published>
    <summary>${escapeXml(pattern.data.summary)}</summary>
  </entry>`;
		})
		.join('\n');
	const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(site.name)}</title>
  <subtitle>${escapeXml(site.description)}</subtitle>
  <link href="${site.url}/"/>
  <link rel="self" href="${site.url}/feed.xml"/>
  <id>${site.url}/</id>
  <updated>${stamp(updated)}</updated>
  <author>
    <name>Lahiru Himesh Madusanka</name>
    <uri>https://sdglhm.com</uri>
  </author>
${entries}
</feed>
`;
	return new Response(body, {
		headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
	});
};
