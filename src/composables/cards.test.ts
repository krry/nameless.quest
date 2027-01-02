import { existsSync } from 'fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Card } from '../schema';
import {
	cards,
	chooseDeck,
	credits,
	deck,
	getCard,
	getNeighbours,
	getPicture,
	suits,
	linkToCard,
	titleCard,
} from './cards';

describe('the cards', () => {
	beforeEach(() => chooseDeck('marseille'));

	it('knows its own by name where they look the same upside down', () => {
		const { symmetric = [], cards } = deck.value;
		expect(new Set(symmetric).size).toBe(16);
		expect(symmetric.filter(id => !cards[id])).toEqual([]);
	});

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
	afterEach(() => chooseDeck('marseille'));

	it('has the same cards as the Marseille, with every side of their meanings', () => {
		const marseille = cards.value.map(card => card.id).sort();
		chooseDeck('soimoi');
		expect(cards.value.map(card => card.id).sort()).toEqual(marseille);
		const bare = cards.value.filter(card =>
			[card.title, card.keywords, card.light, card.shadow, card.fortune].some(it => !it?.length)
		);
		expect(bare).toEqual([]);
	});

	it('has every size of every picture, and of the back', () => {
		chooseDeck('soimoi');
		const images = [deck.value.back, ...cards.value.map(card => card.image)];
		const files = images.flatMap(image =>
			deck.value.sizes.map(([width]) => `public${image}-${width}.webp`)
		);
		expect(files).toHaveLength(158);
		expect(files.filter(file => !existsSync(file))).toEqual([]);
	});

	it('brings its own numbers, titles and words', () => {
		const drawn = { card: 'hierophant', reversed: true };
		expect(titleCard(drawn)).toBe('The Pope, reversed');
		chooseDeck('soimoi');
		expect(titleCard(drawn)).toBe('The Hierophant, reversed');
		expect(getCard('strength')?.number).toBe('VIII');
		expect(getCard('justice')?.number).toBe('XI');
		expect(suits.value.map(({ name }) => name)).toContain('Pentacles');
	});

	it('keeps a reading in the deck it was drawn from, whichever is in use', () => {
		const drawn = { card: 'ace-of-coins', reversed: false };
		expect(titleCard(drawn, 'soimoi')).toBe('Ace of Pentacles');
		chooseDeck('soimoi');
		expect(titleCard(drawn, 'marseille')).toBe('Ace of Coins');
		const card = getCard('king-of-coins', 'marseille') as Card;
		expect(getNeighbours(card).next.title).toBe('The Magician');
		expect(linkToCard(card)).toMatchObject({ query: { deck: 'marseille' } });
		expect(linkToCard(getCard('fool') as Card)).toMatchObject({ query: {} });
	});

	it('thanks the makers of every deck, whichever is in use', () => {
		expect(credits).toHaveLength(6);
		// both licences ask for a name, a link and the licence itself
		expect(credits.join()).toMatch(/Ben-Dov.*cbdtarot\.com.*by-nc-sa\/3\.0/);
		expect(credits.join()).toMatch(/Mike Koz.*koz\.tv.*by\/4\.0/);
	});
});

describe('the Smith-Waite deck', () => {
	beforeEach(() => chooseDeck('smith-waite'));
	afterEach(() => chooseDeck('marseille'));

	it('has the same cards as the Marseille, each with both of its sides', () => {
		const ids = cards.value.map(card => card.id).sort();
		expect(cards.value.filter(card => !card.light[0] || !card.shadow[0])).toEqual([]);
		chooseDeck('marseille');
		expect(ids).toEqual(cards.value.map(card => card.id).sort());
	});

	it('has every size of every picture, and of the back', () => {
		const images = [deck.value.back, ...cards.value.map(card => card.image)];
		const files = images.flatMap(image =>
			deck.value.sizes.map(([width]) => `public${image}-${width}.webp`)
		);
		expect(files.filter(file => !existsSync(file))).toEqual([]);
	});

	it('speaks of upright and reversed, as Waite does', () => {
		expect(getCard('empress')).toMatchObject({ sides: ['Upright', 'Reversed'], number: 'III' });
		expect(getCard('empress')?.shadow[0]).toMatch(/^Light, truth/);
		expect(getCard('fool', 'marseille')?.sides).toEqual(['Light', 'Shadow']);
	});
});
