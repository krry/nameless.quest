import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import soimoi from './soimoi.json';
import mcelroy from './mcelroy.json';

const SIZES = [300, 800];
const inPublic = (path: string): string => resolve(process.cwd(), 'public', `.${path}`);

describe('the Soimoi deck', () => {
	it('has all 78 cards, each with words', () => {
		const ids = Object.keys(soimoi.cards);
		expect(ids).toHaveLength(78);
		expect(soimoi.words).toBe(mcelroy.id);
		expect(ids.sort()).toEqual(Object.keys(mcelroy.cards).sort());
	});

	it('has both sizes of every picture, and of the back', () => {
		const images = [soimoi.back, ...Object.values(soimoi.cards).map(card => card.image)];
		const files = images.flatMap(image => SIZES.map(size => `${image}-${size}.webp`));
		expect(files.filter(file => !existsSync(inPublic(file)))).toEqual([]);
	});

	it('numbers Strength and Justice its own way', () => {
		expect(soimoi.cards.strength.number).toBe('VIII');
		expect(soimoi.cards.justice.number).toBe('XI');
	});

	it('leaves no side of a card empty', () => {
		const empty = Object.entries(mcelroy.cards).filter(([, words]) =>
			[words.keywords, words.light, words.shadow, words.fortune].some(lines => !lines.length)
		);
		expect(empty.map(([id]) => id)).toEqual([]);
	});
});
