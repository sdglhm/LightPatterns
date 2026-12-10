import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site } from '../config';
import { builderPrompt } from '../lib/prompt';
import { pageUrl } from '../lib/seo';

export const prerender = true;

export const GET: APIRoute = async () => {
	const patterns = (await getCollection('patterns', ({ data }) => data.status === 'published')).sort(
		(a, b) => a.data.order - b.data.order,
	);
	const sections = patterns.map((pattern) => {
		const data = pattern.data;
		const url = pageUrl(`/patterns/${pattern.id}`);
		const moves = data.moves.map((move) => `- ${move}`).join('\n');
		const avoid = data.avoid.map((item) => `- ${item}`).join('\n');
		const instructions = builderPrompt({
			title: data.title,
			summary: data.summary,
			principle: data.principle,
			counters: data.counters,
			moves: data.moves,
			avoid: data.avoid,
			url,
		});
		return `# ${data.title}

${url}

> ${data.summary}

Answers ${data.counters}.
Principle: ${data.principle}

## Do this

${moves}

## Keep out

${avoid}

## For builders

${instructions}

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
