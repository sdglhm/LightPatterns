import { site } from '../config';

export function pageUrl(pathname: string) {
	if (pathname === '/' || pathname === '') return `${site.url}/`;
	const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
	const last = path.split('/').pop() ?? '';
	const canonical = last.includes('.') || path.endsWith('/') ? path : `${path}/`;
	return `${site.url}${canonical}`;
}

export const person = {
	'@type': 'Person',
	'@id': 'https://sdglhm.com/#person',
	name: 'Lahiru Himesh Madusanka',
	url: 'https://sdglhm.com',
} as const;

export const organization = {
	'@type': 'Organization',
	'@id': `${site.url}/#organization`,
	name: site.name,
	url: `${site.url}/`,
	logo: {
		'@type': 'ImageObject',
		url: `${site.url}/apple-touch-icon.png`,
		width: 180,
		height: 180,
	},
	founder: { '@id': person['@id'] },
	sameAs: [site.repo, 'https://sdglhm.com'],
} as const;

const website = {
	'@type': 'WebSite',
	'@id': `${site.url}/#website`,
	url: `${site.url}/`,
	name: site.name,
	description: site.description,
	inLanguage: 'en',
	publisher: { '@id': organization['@id'] },
};

export function siteGraph(...nodes: Record<string, unknown>[]) {
	return {
		'@context': 'https://schema.org',
		'@graph': [person, organization, website, ...nodes],
	};
}

export function breadcrumbs(items: { name: string; path: string }[]) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: pageUrl(item.path),
		})),
	};
}
