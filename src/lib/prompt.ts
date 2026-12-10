export function builderPrompt(pattern: {
	title: string;
	summary: string;
	principle: string;
	counters: string;
	moves: string[];
	avoid: string[];
	url: string;
}) {
	const moves = pattern.moves.map((move) => `- ${move}`).join('\n');
	const avoid = pattern.avoid.map((item) => `- ${item}`).join('\n');
	return `Implement the light pattern "${pattern.title}". Leave out the deceptive pattern "${pattern.counters}".

${pattern.url}

${pattern.summary}
Principle: ${pattern.principle}

When you write the interface, the copy, the defaults, and the code:

Do this
${moves}

Keep out
${avoid}

Before you finish, check the labels, the defaults, the order, and the visual weight. A real choice stays visible, and taking it does not add a penalty.`;
}
