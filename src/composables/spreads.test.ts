import { describe, expect, it } from 'vitest';
import { getSpread, spreads } from './spreads';

describe('the spreads', () => {
	it('deals as many cards as each is known for', () => {
		expect(spreads.map(({ id, places }) => [id, places.length])).toEqual([
			['one', 1],
			['three', 3],
			['horseshoe', 7],
			['celtic-cross', 10],
		]);
	});

	it('puts one card in each spot, but for one that crosses another', () => {
		spreads.forEach(({ places }) => {
			const spots = places.filter(({ crossing }) => !crossing).map(p => `${p.column},${p.row}`);
			expect(new Set(spots).size).toBe(spots.length);
			places
				.filter(({ crossing }) => crossing)
				.forEach(p => expect(spots).toContain(`${p.column},${p.row}`));
		});
	});

	it('follows Waite, who crosses the first card with the second and ends on what will come', () => {
		const { places } = getSpread('celtic-cross') ?? { places: [] };
		expect(places.findIndex(({ crossing }) => crossing)).toBe(1);
		expect(places[9].name).toBe('What will come');
	});
});
