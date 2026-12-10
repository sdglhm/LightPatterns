import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'src', 'content', 'patterns');
const EXT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg', '.mp4', '.webm']);
const TYPES = {
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
	'.svg': 'image/svg+xml',
	'.mp4': 'video/mp4',
	'.webm': 'video/webm',
};

/** Serves video and other non-image media that lives next to a pattern's markdown. */
export function patternMedia() {
	return {
		name: 'pattern-media',
		hooks: {
			'astro:server:setup': ({ server }) => {
				server.middlewares.use((req, res, next) => {
					const pathname = decodeURIComponent((req.url ?? '').split('?')[0]);
					const match = pathname.match(/^\/_pattern\/([^/]+)\/([^/]+)$/);
					if (!match) return next();
					const full = resolveSafe(match[1], match[2]);
					if (!full) {
						res.statusCode = 404;
						res.end('Not found');
						return;
					}
					const ext = path.extname(full).toLowerCase();
					res.setHeader('Content-Type', TYPES[ext] ?? 'application/octet-stream');
					res.setHeader('X-Content-Type-Options', 'nosniff');
					if (ext === '.svg') {
						res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'");
					}
					fs.createReadStream(full).pipe(res);
				});
			},
			'astro:build:done': async ({ dir }) => {
				if (!fs.existsSync(CONTENT)) return;
				const outRoot = fileURLToPath(dir);
				for (const slug of fs.readdirSync(CONTENT)) {
					const folder = path.join(CONTENT, slug);
					if (!fs.statSync(folder).isDirectory()) continue;
					for (const name of fs.readdirSync(folder)) {
						const full = resolveSafe(slug, name);
						if (!full) continue;
						const dest = path.join(outRoot, '_pattern', slug, name);
						fs.mkdirSync(path.dirname(dest), { recursive: true });
						fs.copyFileSync(full, dest);
					}
				}
			},
		},
	};
}

function resolveSafe(slug, name) {
	if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
	if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) return null;
	const ext = path.extname(name).toLowerCase();
	if (!EXT.has(ext)) return null;
	const folder = path.resolve(CONTENT, slug);
	const full = path.resolve(folder, name);
	if (full !== folder && !full.startsWith(folder + path.sep)) return null;
	if (!fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
	if (ext === '.svg') {
		const text = fs.readFileSync(full, 'utf8');
		if (/<script|javascript:|on[a-z]+\s*=/i.test(text)) return null;
	}
	return full;
}
