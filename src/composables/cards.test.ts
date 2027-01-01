import { existsSync } from 'fs';
import { afterEach, describe, expect, it } from 'vitest';
import { Card } from '../schema';
import { cfg } from '../store';
import {
	allCredits,
	cards,
	creditsFor,
	deck,
	getCard,
	getNeighbours,
	getPicture,
	suits,
	linkToCard,
	titleCard,
} from './cards';

describe('the cards', () => {
	it('has 78: 22 trumps and four suits of 14', () => {
		expect(new Set(cards.value.map(card => card.id)).size).toBe(78);
		expect(suits.value.map(({ name, cards }) => [name, cards.length])).toEqual([
			['Trumps', 22],
			['Wands', 14],
			['Cups', 14],
			['Swords', 14],
			['Coins', 14],
		]);
	});

	it('has a title and words for every card', () => {
		const bare = cards.value.filter(({ title, light }) => !title || !light?.[0]);
		expect(bare).toEqual([]);
	});

	it('has every size of every picture, and of the back', () => {
		const images = [deck.value.back, ...cards.value.map(card => card.image)];
		const files = images.flatMap(image =>
			deck.value.sizes.map(([width]) => `public${image}-${width}.webp`)
		);
		expect(files.filter(file => !existsSync(file))).toEqual([]);
	});

	it('numbers the Marseille as its cards do', () => {
		expect(getCard('justice')?.number).toBe('VIII');
		expect(getCard('strength')).toMatchObject({ number: 'XI', printed: 'La Force' });
		expect(getCard('death')).toMatchObject({ number: 'XIII', title: 'Nameless' });
		expect(getCard('death')?.printed).toBeUndefined();
		expect(getCard('fool')).toMatchObject({ number: '', printed: 'Le Mat' });
	});

	it('goes round at the ends', () => {
		expect(getNeighbours(getCard('magician') as Card).prev.id).toBe('king-of-coins');
		expect(getNeighbours(getCard('king-of-coins') as Card).next.id).toBe('magician');
	});

	it('names a drawn card, and says when it is reversed', () => {
		expect(titleCard({ card: 'ace-of-cups', reversed: false })).toBe('Ace of Cups');
		expect(titleCard({ card: 'hierophant', reversed: true })).toBe('The Pope, reversed');
	});

	it('offers pictures in whatever sizes a deck has', () => {
		const sizes: [number, number][] = [
			[300, 450],
			[800, 1200],
		];
		expect(getPicture('/cards/other/fool', sizes)).toEqual({
			src: '/cards/other/fool-800.webp',
			srcset: '/cards/other/fool-300.webp 300w, /cards/other/fool-800.webp 800w',
			width: 800,
			height: 1200,
		});
	});
});

describe('the Soimoi deck', () => {
	const choose = (soimoi: boolean) => (cfg.soimoi = soimoi);
	afterEach(() => choose(false));

	it('has the same cards as the Marseille, with every side of their meanings', () => {
		const marseille = cards.value.map(card => card.id).sort();
		choose(true);
		expect(cards.value.map(card => card.id).sort()).toEqual(marseille);
		const bare = cards.value.filter(card =>
			[card.title, card.keywords, card.light, card.shadow, card.fortune].some(it => !it?.length)
		);
		expect(bare).toEqual([]);
	});

	it('has every size of every picture, and of the back', () => {
		choose(true);
		const images = [deck.value.back, ...cards.value.map(card => card.image)];
		const files = images.flatMap(image =>
			deck.value.sizes.map(([width]) => `public${image}-${width}.webp`)
		);
		expect(files).toHaveLength(158);
		expect(files.filter(file => !existsSync(file))).toEqual([]);
	});

	it('brings its own numbers, titles, words and credits', () => {
		const drawn = { card: 'hierophant', reversed: true };
		expect(titleCard(drawn)).toBe('The Pope, reversed');
		choose(true);
		expect(titleCard(drawn)).toBe('The Hierophant, reversed');
		expect(getCard('strength')?.number).toBe('VIII');
		expect(getCard('justice')?.number).toBe('XI');
		expect(suits.value.map(({ name }) => name)).toContain('Pentacles');
		expect(creditsFor(deck.value).join()).toMatch(/Mike Koz.*McElroy/);
	});

	it('keeps a reading in the deck it was drawn from, whichever is in use', () => {
		const drawn = { card: 'ace-of-coins', reversed: false };
		expect(titleCard(drawn, 'soimoi')).toBe('Ace of Pentacles');
		choose(true);
		expect(titleCard(drawn, 'marseille')).toBe('Ace of Coins');
		const card = getCard('king-of-coins', 'marseille') as Card;
		expect(getNeighbours(card).next.title).toBe('The Magician');
		expect(linkToCard(card)).toMatchObject({ query: { deck: 'marseille' } });
		expect(linkToCard(getCard('fool') as Card)).toMatchObject({ query: {} });
	});

	it('thanks the makers of both decks, whichever is in use', () => {
		expect(allCredits).toHaveLength(4);
	});
});
