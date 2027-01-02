import { describe, expect, it } from 'vitest';
import { after } from '.';

describe('after', () => {
	const next = (item: string) => after(['a', 'b', 'c'], i => i === item);

	it('gives the next one, and the first after the last', () => {
		expect(['a', 'b', 'c'].map(next)).toEqual(['b', 'c', 'a']);
	});

	it('starts from the first if none fits', () => {
		expect(next('z')).toBe('a');
	});
});
