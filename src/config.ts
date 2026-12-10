export const site = {
	name: 'Light Patterns',
	url: 'https://lightpatterns.dev',
	alias: 'https://lightpattern.dev',
	description:
		'An open catalog of interface patterns that leave a choice intact, each one an answer to a deceptive pattern.',
	repo: 'https://github.com/sdglhm/LightPatterns',
	branch: 'main',
} as const;

export function editUrl(filePath: string) {
	return `${site.repo}/edit/${site.branch}/${filePath}`;
}

export function treeUrl(filePath: string) {
	return `${site.repo}/tree/${site.branch}/${filePath}`;
}

export function blobUrl(filePath: string) {
	return `${site.repo}/blob/${site.branch}/${filePath}`;
}
