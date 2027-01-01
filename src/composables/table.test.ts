import { describe, expect, it } from 'vitest';
import { fitCards, measure } from './table';

const cross = { columns: 4, rows: 4, ratio: 1.72 };

describe('the table', () => {
	it('shows all of a spread at once, on a small phone or a large screen', () => {
		[
			[250, 400],
			[340, 590],
			[700, 600],
		].forEach(([width, height]) => {
			const size = measure(fitCards(width, height, cross), cross);
			expect(size.width).toBeLessThanOrEqual(width);
			expect(size.height).toBeLessThanOrEqual(height);
		});
	});

	it('makes cards as large as there is room for', () => {
		const card = fitCards(340, 590, cross);
		const { width, height } = measure(card + 1, cross);
		expect(width > 340 || height > 590).toBe(true);
		expect(fitCards(5000, 5000, cross)).toBe(384);
	});
});
