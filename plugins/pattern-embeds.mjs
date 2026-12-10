import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineMdastPlugin } from 'satteri';

const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif']);
const VIDEO_EXT = new Set(['mp4', 'webm']);
const MEDIA_EXT = new Set([...IMAGE_EXT, ...VIDEO_EXT]);

const EMBED_HOSTS = new Set([
	'www.youtube.com',
	'youtube.com',
	'www.youtube-nocookie.com',
	'youtube-nocookie.com',
	'player.vimeo.com',
	'vimeo.com',
	'codepen.io',
	'www.codepen.io',
]);

/**
 * Sätteri directives for pattern folders.
 * Images stay as markdown images so Astro can bundle them.
 * Videos are served from the pattern folder. HTML examples are inlined
 * into a sandboxed iframe so they are not a same-origin page of their own.
 */
export function patternEmbeds() {
	return (factory) => {
		const slug = slugFrom(factory.fileURL);
		const dir = factory.fileURL ? path.dirname(fileURLToPath(factory.fileURL)) : null;
		const inPattern = Boolean(slug && dir);

		return defineMdastPlugin({
			name: 'pattern-embeds',
			image(node) {
				if (!inPattern) return;
				const local = classify(node.url);
				if (local.kind === 'remote' || local.kind === 'rooted') {
					fail(
						`${slug}: save the image in this folder and use ./filename, instead of ${node.url}`,
					);
				}
				if (local.kind !== 'local') {
					fail(`${slug}: images have to be files in the same folder as index.md (${node.url})`);
				}
				if (!IMAGE_EXT.has(local.ext)) {
					fail(`${slug}: ${local.name} is not an image file`);
				}
				if (!node.alt || !node.alt.trim()) {
					fail(`${slug}: describe ${local.name} in the image alt text`);
				}
				const full = assertFile(dir, local.name, slug);
				assertSafeSvg(full, slug);
			},
			link(node, ctx) {
				if (!inPattern) return;
				const local = classify(node.url);
				if (local.kind !== 'local') return;
				if (local.ext === 'html') {
					fail(
						`${slug}: embed ${local.name} with ::example{src="./${local.name}" title="..."} so it stays sandboxed`,
					);
				}
				if (!MEDIA_EXT.has(local.ext)) {
					fail(`${slug}: ${local.name} is not a media file in this folder`);
				}
				assertFile(dir, local.name, slug);
				ctx.setField(node, 'url', `/_pattern/${slug}/${local.name}`);
			},
			leafDirective(node, ctx) {
				if (!inPattern) {
					fail('Embed directives belong in a pattern folder');
				}
				const attrs = node.attributes ?? {};
				const label = textOf(ctx, node);
				if (node.name === 'youtube') {
					const id = attrs.id ?? '';
					const title = required(attrs.title || label, `${slug}: ::youtube needs a title`);
					if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) {
						fail(`${slug}: ::youtube id is not a YouTube id`);
					}
					ctx.replaceNode(
						node,
						html(
							`<figure class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${attr(id)}" title="${attr(title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe><figcaption>${text(title)}</figcaption></figure>`,
						),
					);
					return;
				}
				if (node.name === 'vimeo') {
					const id = attrs.id ?? '';
					const title = required(attrs.title || label, `${slug}: ::vimeo needs a title`);
					if (!/^\d{6,12}$/.test(id)) fail(`${slug}: ::vimeo id should be the numeric video id`);
					ctx.replaceNode(
						node,
						html(
							`<figure class="embed"><iframe src="https://player.vimeo.com/video/${attr(id)}" title="${attr(title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe><figcaption>${text(title)}</figcaption></figure>`,
						),
					);
					return;
				}
				if (node.name === 'embed') {
					const title = required(attrs.title || label, `${slug}: ::embed needs a title`);
					const src = embedUrl(attrs.src, slug);
					ctx.replaceNode(
						node,
						html(
							`<figure class="embed"><iframe src="${attr(src)}" title="${attr(title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe><figcaption>${text(title)}</figcaption></figure>`,
						),
					);
					return;
				}
				if (node.name === 'video') {
					const name = localFile(attrs.src, VIDEO_EXT, slug, '::video');
					assertFile(dir, name, slug);
					const caption = attrs.caption || label;
					const captionHtml = caption ? `<figcaption>${text(caption)}</figcaption>` : '';
					ctx.replaceNode(
						node,
						html(
							`<figure class="embed"><video src="/_pattern/${attr(slug)}/${attr(name)}" controls playsinline preload="metadata"${caption ? ` aria-label="${attr(caption)}"` : ''}></video>${captionHtml}</figure>`,
						),
					);
					return;
				}
				if (node.name === 'example') {
					const name = localFile(attrs.src, new Set(['html']), slug, '::example');
					const title = required(attrs.title || label, `${slug}: ::example needs a title`);
					const full = assertFile(dir, name, slug);
					const doc = fs.readFileSync(full, 'utf8');
					ctx.replaceNode(
						node,
						html(
							`<figure class="embed"><iframe class="example-frame" sandbox="allow-scripts" title="${attr(title)}" srcdoc="${attr(doc)}"></iframe><figcaption>${text(title)}</figcaption></figure>`,
						),
					);
					return;
				}
				fail(
					`${slug}: unknown directive ::${node.name}. Use ::youtube, ::vimeo, ::video, ::example, or ::embed`,
				);
			},
			containerDirective(node, ctx) {
				if (!inPattern) fail('Callouts belong in a pattern folder');
				if (node.name !== 'note' && node.name !== 'watch') {
					fail(`${slug}: unknown callout ::: ${node.name}. Use :::note or :::watch`);
				}
				const label = node.name === 'note' ? 'Note' : 'Watch out';
				ctx.prependChild(node, {
					type: 'paragraph',
					children: [{ type: 'text', value: label }],
				});
				ctx.setProperty(node, 'data', {
					hName: 'aside',
					hProperties: { className: ['callout', node.name] },
				});
			},
			textDirective(node, ctx) {
				if (node.data?.hName) return;
				const parts = [{ type: 'text', value: `:${node.name}` }];
				if (node.children?.length) {
					parts.push({ type: 'text', value: '[' }, ...node.children, { type: 'text', value: ']' });
				}
				const attributes = Object.entries(node.attributes ?? {}).map(([key, value]) =>
					value ? `${key}="${value}"` : key,
				);
				if (attributes.length) parts.push({ type: 'text', value: `{${attributes.join(' ')}}` });
				ctx.replaceNode(node, parts);
			},
		});
	};
}

function slugFrom(fileURL) {
	if (!fileURL) return null;
	const decoded = decodeURIComponent(fileURL.pathname);
	const match = decoded.match(/\/content\/patterns\/([a-z0-9]+(?:-[a-z0-9]+)*)\/index\.md$/);
	return match?.[1] ?? null;
}

function classify(url) {
	if (!url) return { kind: 'bad' };
	if (url.startsWith('#') || url.startsWith('mailto:') || url.startsWith('tel:')) return { kind: 'leave' };
	if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) return { kind: 'remote' };
	if (url.startsWith('/')) return { kind: 'rooted' };
	const name = url.replace(/^\.\//, '');
	if (
		name.includes('..') ||
		name.includes('/') ||
		name.includes('\\') ||
		name.includes('?') ||
		name.includes('#') ||
		!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)
	) {
		return { kind: 'bad' };
	}
	const ext = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
	return { kind: 'local', name, ext };
}

function localFile(src, exts, slug, directive) {
	if (!src) fail(`${slug}: ${directive} needs a src in this folder`);
	const local = classify(src.startsWith('./') ? src : `./${src}`);
	if (local.kind !== 'local' || !exts.has(local.ext)) {
		fail(`${slug}: ${directive} src must be a file in this folder`);
	}
	return local.name;
}

function assertFile(dir, name, slug) {
	const full = path.resolve(dir, name);
	const root = path.resolve(dir);
	if (full !== root && !full.startsWith(root + path.sep)) {
		fail(`${slug}: ${name} has to stay in the pattern folder`);
	}
	if (!fs.existsSync(full) || !fs.statSync(full).isFile()) {
		fail(`${slug}: ${name} is missing from the pattern folder`);
	}
	return full;
}

function assertSafeSvg(full, slug) {
	if (!full.endsWith('.svg')) return;
	const text = fs.readFileSync(full, 'utf8');
	if (/<script|javascript:|on[a-z]+\s*=/i.test(text)) {
		fail(`${slug}: ${path.basename(full)} cannot include a script`);
	}
}

function embedUrl(src, slug) {
	if (!src) fail(`${slug}: ::embed needs an https src`);
	let url;
	try {
		url = new URL(src);
	} catch {
		fail(`${slug}: ::embed src is not a URL`);
	}
	if (url.protocol !== 'https:' || !EMBED_HOSTS.has(url.hostname)) {
		fail(`${slug}: ::embed only allows YouTube, Vimeo, and CodePen https URLs`);
	}
	return url.toString();
}

function required(value, message) {
	if (!value || !String(value).trim()) fail(message);
	return String(value).trim();
}

function textOf(ctx, node) {
	try {
		return ctx.textContent(node).trim();
	} catch {
		return '';
	}
}

function attr(value) {
	return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function text(value) {
	return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function html(value) {
	return { type: 'html', value };
}

function fail(message) {
	throw new Error(message);
}
