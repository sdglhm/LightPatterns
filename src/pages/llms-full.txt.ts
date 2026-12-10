import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config';
import { pageUrl } from '../lib/seo';

export const prerender = true;

export const GET: APIRoute = async () => {
	const patterns = (await getCollection('patterns', ({ data }) => data.status === 'published')).sort(
		(a, b) => a.data.order - b.data.order,
	);
	const sections = patterns.map((pattern) => {
		const data = pattern.data;
		const moves = data.moves.map((move) => `- ${move}`).join('\n');
		const avoid = data.avoid.map((item) => `- ${item}`).join('\n');
		return `# ${data.title}

${pageUrl(`/patterns/${pattern.id}`)}

> ${data.summary}

Answers ${data.counters}.
Principle: ${data.principle}

## Do this

${moves}

## Keep out

${avoid}

${pattern.body?.trim() ?? ''}
`;
	});
	const body = `# ${site.name}

> ${site.description}

Text is CC BY 4.0. Code is MIT. The short index is ${pageUrl('/llms.txt')}.

${sections.join('\n')}
`;
	return new Response(body, {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
