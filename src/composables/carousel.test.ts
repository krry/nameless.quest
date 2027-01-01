import { describe, expect, it } from 'vitest';
import { atPlace, nearestPlace, settle } from './carousel';

describe('the carousel', () => {
	it('goes round in both directions', () => {
		expect([-5, -1, 0, 3, 4, 9].map(place => atPlace(place, 4))).toEqual([3, 3, 0, 3, 0, 1]);
	});

	it('takes the shorter way to something', () => {
		expect(nearestPlace(0, 3, 4)).toBe(-1);
		expect(nearestPlace(0, 1, 4)).toBe(1);
		expect(nearestPlace(7, 0, 4)).toBe(8);
		expect(nearestPlace(-3, 1, 4)).toBe(-3);
	});

	it('moves on for a long swipe or a quick one, and springs back otherwise', () => {
		expect(settle(-80, 160, 900)).toBe(1);
		expect(settle(80, 160, 900)).toBe(-1);
		expect(settle(-30, 160, 60)).toBe(1);
		expect(settle(-30, 160, 900)).toBe(0);
		expect(settle(5, 160, 5)).toBe(0);
	});
});
