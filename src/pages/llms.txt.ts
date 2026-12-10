import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config';
import { pageUrl } from '../lib/seo';

export const prerender = true;

export const GET: APIRoute = async () => {
	const patterns = (await getCollection('patterns', ({ data }) => data.status === 'published')).sort(
		(a, b) => a.data.order - b.data.order,
	);
	const link = (label: string, path: string, detail: string) =>
		`- [${label}](${pageUrl(path)}): ${detail}`;
	const body = `# ${site.name}

> ${site.description}

Each entry is the interface move to use instead of a known deceptive pattern. The words are original. Text is CC BY 4.0. Code is MIT. Additions are pull requests.

## Pages

${link('Catalog', '/patterns', 'Every published pattern')}
${link('About', '/about', 'What a light pattern is, and how an entry is published')}
${link('Contribute', '/contribute', 'How to add a pattern as a folder of markdown')}

## Patterns

${patterns
	.map((pattern) => link(pattern.data.title, `/patterns/${pattern.id}`, pattern.data.summary))
	.join('\n')}

## Optional

${link('Full catalog text', '/llms-full.txt', 'Every published pattern, including the explanation')}
- [Feed](${site.url}/feed.xml): Atom feed of published patterns
`;
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
