// @ts-check
import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { figureCaptions } from './plugins/figure-captions.mjs';
import { patternEmbeds } from './plugins/pattern-embeds.mjs';
import { patternMedia } from './plugins/pattern-media.mjs';

export default defineConfig({
	site: 'https://lightpatterns.dev',
	trailingSlash: 'always',
	integrations: [patternMedia()],
	markdown: {
		processor: satteri({
			features: { directive: true },
			mdastPlugins: [patternEmbeds()],
			hastPlugins: [figureCaptions()],
		}),
	},
});
