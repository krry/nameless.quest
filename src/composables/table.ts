export interface Layout {
	columns: number;
	rows: number;
	ratio: number; // of a card's height to its width
}

interface Size {
	column: number;
	gap: number;
	label: number;
	name: number;
	width: number;
	height: number;
}

/** everything in a spread follows from how wide a card is, in pixels */
export function measure(card: number, { columns, rows, ratio }: Layout): Size {
	const label = Math.min(Math.max(card * 0.2, 26), 48);
	const name = rows === 1 && columns > 1 ? label * 1.7 : 0; // taller spreads leave names to the words
	const gap = Math.max(6, card * 0.12);
	const column = Math.max(card, 50); // room for the longest place name
	return {
		column,
		gap,
		label,
		name,
		width: columns * column + (columns - 1) * gap,
		height: rows * (label + card * ratio + name) + (rows - 1) * gap,
	};
}

/** the widest cards that let all of a spread be seen at once */
export function fitCards(width: number, height: number, layout: Layout, widest = 384): number {
	let card = widest;
	const isOver = () => {
		const size = measure(card, layout);
		return size.width > width || size.height > height;
	};
	while (card > 24 && isOver()) card--;
	return card;
}
