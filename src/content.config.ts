import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { patternTags } from './lib/tags';

const calendarDay = z.union([z.string(), z.date()]).transform((value) => {
	if (value instanceof Date && !Number.isNaN(value.getTime())) {
		const year = value.getFullYear();
		const month = String(value.getMonth() + 1).padStart(2, '0');
		const day = String(value.getDate()).padStart(2, '0');
		return `${year}-${month}-${day}`;
	}
	if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
	throw new Error('Use a YYYY-MM-DD date');
});

const patterns = defineCollection({
	loader: glob({
		pattern: '**/index.md',
		base: './src/content/patterns',
		generateId: ({ entry }) => entry.replace(/\\/g, '/').replace(/\/index\.md$/, ''),
	}),
	schema: z.object({
		title: z.string().min(2),
		summary: z.string().min(24),
		principle: z.string().min(24),
		status: z.enum(['draft', 'in-review', 'published']),
		order: z.number().int().positive(),
		counters: z.string().min(2),
		countersUrl: z.url(),
		tags: z.array(z.enum(patternTags)).min(1),
		moves: z.array(z.string().min(12)).min(2),
		avoid: z.array(z.string().min(12)).min(2),
		sources: z
			.array(
				z.object({
					title: z.string().min(2),
					url: z.url(),
				}),
			)
			.min(1),
		related: z.array(reference('patterns')).optional(),
		authors: z
			.array(
				z.object({
					name: z.string().min(2),
					url: z.url().optional(),
				}),
			)
			.optional(),
		created: calendarDay,
		updated: calendarDay.optional(),
	}),
});

export const collections = { patterns };
