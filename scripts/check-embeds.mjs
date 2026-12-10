import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { markdownToHtml } from 'satteri';
import { patternEmbeds } from '../plugins/pattern-embeds.mjs';
import { figureCaptions } from '../plugins/figure-captions.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lightpatterns-'));
const dir = path.join(root, 'content', 'patterns', 'plain-decline');
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(
	path.join(dir, 'figure.svg'),
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>',
);
fs.writeFileSync(
	path.join(dir, 'example.html'),
	'<!doctype html><p class="sample">Say "no" &amp; move on</p>',
);
fs.writeFileSync(
	path.join(dir, 'clip.mp4'),
	'',
);

const source = `At 12:30 the offer ends.

:::note
The decline can be short.
:::

![Two peer actions](./figure.svg "Both actions share one row.")

::youtube{id="dQw4w9WgXcQ" title="A walkthrough"}

::example{src="./example.html" title="Try the dialog"}

::video{src="./clip.mp4" caption="The cancel path"}
`;

const fileURL = pathToFileURL(path.join(dir, 'index.md'));
const result = markdownToHtml(source, {
	features: { directive: true, gfm: true },
	fileURL,
	mdastPlugins: [patternEmbeds()],
	hastPlugins: [figureCaptions()],
});
const html = result.html;

assert(html.includes('At 12:30 the offer ends.'), 'times should survive directive parsing');
assert(html.includes('<aside class="callout note">'), 'note callout');
assert(html.includes('Note'), 'callout label');
assert(html.includes('<figure class="frame">'), 'captioned image becomes a figure');
assert(html.includes('<figcaption>Both actions share one row.</figcaption>'), 'caption text');
assert(html.includes('alt="Two peer actions"'), 'alt text kept');
assert(html.includes('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'), 'youtube embed');
assert(html.includes('sandbox="allow-scripts"'), 'example sandbox');
assert(html.includes('srcdoc="'), 'example inlined');
assert(html.includes('Say &quot;no&quot;'), 'quotes escaped in srcdoc');
assert(html.includes('src="/_pattern/plain-decline/clip.mp4"'), 'video stays in the folder URL');

await rejects('https://example.com/remote.png', 'remote images');
await rejects('![x](../secret.png)', 'parent paths');
await rejects('::youtube{id="nope" title="Bad"}', 'bad youtube ids');
await rejects(':::scare\nHi\n:::', 'unknown callouts');

console.log('embed checks passed');

function assert(condition, message) {
	if (!condition) {
		console.error(html);
		throw new Error(message);
	}
}

async function rejects(fragment, message) {
	const sample = fragment.startsWith('![') || fragment.startsWith('::') ? fragment : `![x](${fragment})`;
	let threw = false;
	try {
		const compiled = markdownToHtml(`${sample}\n`, {
			features: { directive: true },
			fileURL,
			mdastPlugins: [patternEmbeds()],
			hastPlugins: [figureCaptions()],
		});
		if (compiled instanceof Promise) await compiled;
	} catch {
		threw = true;
	}
	if (!threw) throw new Error(`expected a failure for ${message}`);
}
