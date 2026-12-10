import { getCollection, render, type CollectionEntry } from 'astro:content';

export type Pattern = CollectionEntry<'patterns'>;

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function loadPatterns() {
	const all = await getCollection('patterns');
	const orders = new Map<number, string>();

	for (const entry of all) {
		if (!slugPattern.test(entry.id)) {
			throw new Error(`${entry.id} needs a kebab-case folder name`);
		}
		const previous = orders.get(entry.data.order);
		if (previous) {
			throw new Error(`${previous} and ${entry.id} both use order ${entry.data.order}`);
		}
		orders.set(entry.data.order, entry.id);
		if ((entry.body ?? '').trim().length < 80) {
			throw new Error(`${entry.id} needs a written explanation in index.md`);
		}
		await render(entry);
	}

	const byOrder = (a: Pattern, b: Pattern) => a.data.order - b.data.order;
	const published = all.filter((entry) => entry.data.status === 'published').sort(byOrder);
	const pending = all.filter((entry) => entry.data.status !== 'published').sort(byOrder);
	return { published, pending };
}

export function routedStatus(status: Pattern['data']['status']) {
	if (status === 'published') return true;
	if (import.meta.env.DEV) return true;
	return status === 'in-review' && process.env.PATTERN_PREVIEW === '1';
}
