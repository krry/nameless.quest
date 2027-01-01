import { Place, Spread } from '../schema';

/** cards side by side */
const row = (...names: string[]): Place[] =>
	names.map((name, index) => ({ name, column: index + 1, row: 1 }));

// cards are dealt in the order of their places
export const spreads: Spread[] = [
	{ id: 'one', name: 'One card', places: row('Your card') },
	{ id: 'three', name: 'Three cards', places: row('Past', 'Present', 'Future') },
];

export const getSpread = (id?: string): Spread | undefined =>
	spreads.find(spread => spread.id === id);
