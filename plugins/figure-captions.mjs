import { defineHastPlugin } from 'satteri';

/** Turn `![alt](./file.png "caption")` into a figure with a figcaption. */
export function figureCaptions() {
	return defineHastPlugin({
		name: 'figure-captions',
		element: {
			filter: ['p'],
			visit(node, ctx) {
				const children = node.children ?? [];
				if (children.length !== 1) return;
				const img = children[0];
				if (!img || img.type !== 'element' || img.tagName !== 'img') return;
				const title = img.properties?.title;
				if (typeof title !== 'string' || !title.trim()) return;
				const properties = { ...(img.properties ?? {}) };
				delete properties.title;
				ctx.replaceNode(node, {
					type: 'element',
					tagName: 'figure',
					properties: { className: ['frame'] },
					children: [
						{ type: 'element', tagName: 'img', properties, children: [] },
						{
							type: 'element',
							tagName: 'figcaption',
							properties: {},
							children: [{ type: 'text', value: title }],
						},
					],
				});
			},
		},
	});
}
