import fs from 'node:fs';
import path from 'node:path';

const slug = process.argv[2];
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
	console.error('Usage: npm run new-pattern -- plain-decline');
	process.exit(1);
}

const dest = path.join('src', 'content', 'patterns', slug);
if (fs.existsSync(dest)) {
	console.error(`${dest} already exists`);
	process.exit(1);
}

fs.cpSync(path.join('templates', 'pattern'), dest, { recursive: true });

const orders = [];
const root = path.join('src', 'content', 'patterns');
for (const folder of fs.readdirSync(root)) {
	const index = path.join(root, folder, 'index.md');
	if (!fs.existsSync(index)) continue;
	const match = fs.readFileSync(index, 'utf8').match(/^order:\s*(\d+)\s*$/m);
	if (match) orders.push(Number(match[1]));
}
const order = orders.length ? Math.max(...orders) + 1 : 1;
const title = slug.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());

const indexPath = path.join(dest, 'index.md');
const text = fs
	.readFileSync(indexPath, 'utf8')
	.replace('title: "Pattern title"', `title: ${JSON.stringify(title)}`)
	.replace('order: 100', `order: ${order}`);
fs.writeFileSync(indexPath, text);
console.log(`Created ${dest} at order ${order}`);
