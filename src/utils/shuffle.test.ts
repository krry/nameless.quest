import { afterEach, describe, expect, it, vi } from 'vitest';
import { drawCards, randomBelow, shuffle } from './shuffle';

const deck = Array.from({ length: 78 }, (_, i) => `card-${i}`);

const rig = (...values: number[]) =>
	vi.spyOn(crypto, 'getRandomValues').mockImplementation(array => {
		(array as Uint32Array)[0] = values.shift() ?? 0;
		return array;
	});

describe('the shuffle', () => {
	afterEach(() => vi.restoreAllMocks());

	it('keeps every card, and leaves the deck it was given alone', () => {
		const before = [...deck];
		const shuffled = shuffle(deck);
		expect(deck).toEqual(before);
		expect(shuffled).not.toEqual(deck);
		expect([...shuffled].sort()).toEqual([...deck].sort());
	});

	it('throws again rather than favour the low numbers', () => {
		const spy = rig(2 ** 32 - 1, 77);
		expect(randomBelow(78)).toBe(77);
		expect(spy).toHaveBeenCalledTimes(2);
	});

	it('gives every order of three cards an even chance', () => {
		const orders: Record<string, number> = {};
		for (let i = 0; i < 6000; i++) {
			const order = shuffle(['a', 'b', 'c']).join('');
			orders[order] = (orders[order] ?? 0) + 1;
		}
		expect(Object.keys(orders)).toHaveLength(6);
		// 1000 each, give or take seven standard deviations
		Object.values(orders).forEach(count => expect(Math.abs(count - 1000)).toBeLessThan(200));
	});

	it('never deals a card twice', () => {
		for (let i = 0; i < 200; i++) {
			expect(new Set(drawCards(deck, 3).map(({ card }) => card)).size).toBe(3);
		}
	});

	it('turns cards upside down about half the time', () => {
		const reversed = drawCards(
			Array.from({ length: 2000 }, (_, i) => `${i}`),
			2000
		).filter(drawn => drawn.reversed).length;
		expect(Math.abs(reversed - 1000)).toBeLessThan(160);
	});

	it('never reverses a card that looks the same upside down', () => {
		const turned = new Set<string>();
		for (let i = 0; i < 200; i++) {
			drawCards(['a', 'b', 'c'], 3, ['b']).forEach(
				({ card, reversed }) => reversed && turned.add(card)
			);
		}
		expect([...turned].sort()).toEqual(['a', 'c']);
	});
});
