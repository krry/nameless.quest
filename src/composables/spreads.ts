import { Place, Spread } from '../schema';

/** cards side by side */
const row = (...places: [name: string, meaning?: string][]): Place[] =>
	places.map(([name, meaning], index) => ({ name, meaning, column: index + 1, row: 1 }));

// cards are dealt in the order of their places, whose meanings are explained in docs/tarot/SPREADS.md
export const spreads: Spread[] = [
	{ id: 'one', name: 'One card', hint: 'A single thought to sit with', places: row(['Your card']) },
	{
		id: 'three',
		name: 'Three cards',
		hint: 'Past, present, future',
		places: row(
			['Past', 'What led here'],
			['Present', 'Where things stand'],
			['Future', 'Where they are heading']
		),
	},
	{
		id: 'horseshoe',
		name: 'Horseshoe',
		hint: 'A way through something in particular',
		places: [
			{ name: 'Past', meaning: 'What led here', column: 1, row: 4 },
			{ name: 'Present', meaning: 'Where things stand', column: 1, row: 3 },
			{ name: 'Hidden', meaning: 'What you may not have noticed', column: 1, row: 2 },
			{ name: 'Obstacle', meaning: 'What stands in the way', column: 2, row: 1 },
			{ name: 'Around you', meaning: 'Other people, and the setting', column: 3, row: 2 },
			{ name: 'Advice', meaning: 'What you could do', column: 3, row: 3 },
			{ name: 'Outcome', meaning: 'Where this is likely to lead', column: 3, row: 4 },
		],
	},
	{
		id: 'celtic-cross',
		name: 'Celtic Cross',
		hint: 'The whole of a matter, from every side',
		places: [
			{ name: 'Covers you', meaning: 'The air you are moving in', column: 2, row: 2 },
			{ name: 'Crosses you', meaning: 'What works against you', column: 2, row: 2, crossing: true },
			{ name: 'Crowns you', meaning: 'Your aim, or the best to hope for', column: 2, row: 1 },
			{ name: 'Beneath you', meaning: 'What the matter stands on', column: 2, row: 3 },
			{ name: 'Behind you', meaning: 'What is passing away', column: 1, row: 2 },
			{ name: 'Before you', meaning: 'What is coming soon', column: 3, row: 2 },
			{ name: 'Yourself', meaning: 'How you stand in all this', column: 4, row: 4 },
			{ name: 'Your house', meaning: 'The people and places around you', column: 4, row: 3 },
			{ name: 'Hopes or fears', meaning: 'What you wish for, or dread', column: 4, row: 2 },
			{ name: 'What will come', meaning: 'Where it all leads', column: 4, row: 1 },
		],
	},
];

export const getSpread = (id?: string): Spread | undefined =>
	spreads.find(spread => spread.id === id);
