import { existsSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { cards, deck, getCard, getNeighbours, getPicture, suits, titleCard } from './cards';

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
		expect(getNeighbours('magician').prev.id).toBe('king-of-coins');
		expect(getNeighbours('king-of-coins').next.id).toBe('magician');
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
