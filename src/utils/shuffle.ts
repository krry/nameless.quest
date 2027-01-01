import { DrawnCard } from '../schema';

/** a whole number from 0 up to but not including max, every one equally likely */
export function randomBelow(max: number): number {
	const range = 2 ** 32;
	// the last few values would favour the low numbers, so they're thrown again
	const fair = range - (range % max);
	const roll = new Uint32Array(1);
	do crypto.getRandomValues(roll);
	while (roll[0] >= fair);
	return roll[0] % max;
}

/** Fisher-Yates, on a copy */
export function shuffle<T>(items: T[]): T[] {
	const shuffled = [...items];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = randomBelow(i + 1);
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
}

/** shuffle the whole deck and deal from the top. Symmetric cards have no upside down */
export function drawCards(ids: string[], count: number, symmetric: string[] = []): DrawnCard[] {
	return shuffle(ids)
		.slice(0, count)
		.map(card => ({ card, reversed: !symmetric.includes(card) && randomBelow(2) === 1 }));
}
