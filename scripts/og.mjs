import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public/og');
const regular = join(root, 'node_modules/geist/dist/fonts/geist-sans/Geist-Regular.ttf');
const medium = join(root, 'node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf');

const ink = '#1a1a1a';
const muted = '#6f6e68';
const bg = '#f7f6f3';
const width = 1200;
const height = 630;
const textWidth = 1040;

function field(text, name) {
	const quoted = text.match(new RegExp(`^${name}:\\s*"([^"]*)"\\s*$`, 'm'));
	if (quoted) return quoted[1];
	const plain = text.match(new RegExp(`^${name}:\\s*(\\S+)\\s*$`, 'm'));
	if (plain) return plain[1];
	throw new Error(`Missing ${name}`);
}

function escapeXml(value) {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function measure(text, size) {
	let total = 0;
	for (const char of text) {
		if (char === ' ') total += size * 0.28;
		else if ('iljt.,:;’\'|'.includes(char)) total += size * 0.28;
		else if ('mwMW@'.includes(char)) total += size * 0.78;
		else if (char !== char.toLowerCase()) total += size * 0.62;
		else total += size * 0.52;
	}
	return total;
}

function wrap(text, size, maxWidth, maxLines) {
	const words = text.split(/\s+/).filter(Boolean);
	const lines = [];
	let current = '';
	for (const word of words) {
		const next = current ? `${current} ${word}` : word;
		if (current && measure(next, size) > maxWidth) {
			lines.push(current);
			current = word;
		} else {
			current = next;
		}
	}
	if (current) lines.push(current);
	if (lines.length <= maxLines) return lines;
	const kept = lines.slice(0, maxLines);
	let last = kept[maxLines - 1];
	const ellipsis = '…';
	while (last && measure(`${last}${ellipsis}`, size) > maxWidth) {
		last = last.slice(0, -1).trimEnd();
	}
	kept[maxLines - 1] = `${last}${ellipsis}`;
	return kept;
}

function text(value, x, y, size, options = {}) {
	const weight = options.weight ?? 400;
	const fill = options.fill ?? ink;
	const spacing = options.spacing ? ` letter-spacing="${options.spacing}"` : '';
	return `<text x="${x}" y="${y}" fill="${fill}" font-family="Geist" font-size="${size}" font-weight="${weight}"${spacing}>${escapeXml(value)}</text>`;
}

function card({ kicker, title, dek }) {
	const titleSize = kicker ? 84 : 96;
	const dekSize = 32;
	const titleLines = wrap(title, titleSize, textWidth, 2);
	const dekLines = wrap(dek, dekSize, textWidth, 3);
	const titleStart = kicker ? 392 : 340;
	const titleStep = titleSize * 0.98;
	const dekStart = titleStart + titleLines.length * titleStep + 36;
	const lines = [
		text('Light Patterns', 164, 100, 30, { weight: 500, spacing: -0.6 }),
	];
	if (kicker) lines.push(text(kicker, 80, 280, 24, { fill: muted }));
	titleLines.forEach((line, index) => {
		lines.push(
			text(line, 80, titleStart + index * titleStep, titleSize, { weight: 500, spacing: -3.2 }),
		);
	});
	dekLines.forEach((line, index) => {
		lines.push(text(line, 80, dekStart + index * 46, dekSize, { fill: muted }));
	});

	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bg}"/>
  <g transform="translate(80 68) scale(1.5)">
    <rect x="3" y="3" width="12" height="12" rx="3.25" fill="${ink}"/>
    <rect x="3" y="17" width="12" height="12" rx="3.25" fill="${ink}"/>
    <rect x="17" y="17" width="12" height="12" rx="3.25" fill="${ink}"/>
    <rect x="18.15" y="4.15" width="9.7" height="9.7" rx="2.4" fill="none" stroke="${ink}" stroke-width="1.85"/>
  </g>
  ${lines.join('\n  ')}
</svg>`;
}

function write(filePath, svg) {
	const resvg = new Resvg(svg, {
		font: {
			fontFiles: [regular, medium],
			loadSystemFonts: false,
			defaultFontFamily: 'Geist',
		},
	});
	mkdirSync(dirname(filePath), { recursive: true });
	writeFileSync(filePath, resvg.render().asPng());
}

const patternRoot = join(root, 'src/content/patterns');
const patterns = readdirSync(patternRoot, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.map((entry) => {
		const text = readFileSync(join(patternRoot, entry.name, 'index.md'), 'utf8');
		return {
			slug: entry.name,
			title: field(text, 'title'),
			summary: field(text, 'summary'),
			counters: field(text, 'counters'),
			status: field(text, 'status'),
		};
	});

const published = patterns.filter((pattern) => pattern.status === 'published').length;

rmSync(outDir, { recursive: true, force: true });

const pages = [
	{
		file: 'site.png',
		title: 'Light patterns',
		dek: `${published} interfaces that keep a choice visible. Each one answers a deceptive pattern.`,
	},
	{
		file: 'catalog.png',
		title: 'Catalog',
		dek: 'Every light pattern in the catalog, and the deceptive pattern it answers.',
	},
	{
		file: 'about.png',
		title: 'About',
		dek: 'Patterns you can specify, review, and ship. Each one keeps a choice visible.',
	},
	{
		file: 'contribute.png',
		title: 'Contribute',
		dek: 'An entry is a folder. The status field is the publish switch.',
	},
];

for (const page of pages) {
	write(join(outDir, page.file), card(page));
}

for (const pattern of patterns) {
	write(
		join(outDir, 'patterns', `${pattern.slug}.png`),
		card({
			kicker: `Answers ${pattern.counters}`,
			title: pattern.title,
			dek: pattern.summary,
		}),
	);
}

const icon = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="#1a1a1a"/>
  <g transform="translate(4.6 4.6) scale(0.71)" fill="#fff" stroke="none">
    <rect x="3" y="3" width="12" height="12" rx="3.25"/>
    <rect x="3" y="17" width="12" height="12" rx="3.25"/>
    <rect x="17" y="17" width="12" height="12" rx="3.25"/>
    <rect x="18.15" y="4.15" width="9.7" height="9.7" rx="2.4" fill="none" stroke="#fff" stroke-width="1.85"/>
  </g>
</svg>`;
write(join(root, 'public/apple-touch-icon.png'), icon);

console.log(`Wrote ${pages.length + patterns.length} Open Graph images to public/og`);
