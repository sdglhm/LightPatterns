export const patternTags = [
	'attention',
	'choice',
	'money',
	'language',
	'consent',
	'account',
	'ads',
] as const;

export type PatternTag = (typeof patternTags)[number];

export const tagLabels: Record<PatternTag, string> = {
	attention: 'Attention',
	choice: 'Choice',
	money: 'Money',
	language: 'Language',
	consent: 'Consent',
	account: 'Account',
	ads: 'Ads',
};
