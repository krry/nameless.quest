import { computed } from 'vue';
import { Card, CardWords, Deck, DrawnCard, Suit } from '../schema';
import marseille from '../data/tarot/marseille/deck.json';
import benDov from '../data/tarot/marseille/words.json';
import soimoi from '../data/tarot/soimoi/deck.json';
import mcElroy from '../data/tarot/soimoi/words.json';
import { cfg } from '../store';

// each deck names the words that go with it, and both know a card by the same id
const decks = [marseille, soimoi] as unknown as Deck[];
const words: CardWords[] = [benDov, mcElroy];

/** the deck in use: the only place that chooses one */
export const deck = computed<Deck>(() => decks[cfg.soimoi ? 1 : 0]);

/** the words that go with the deck in use */
export const deckWords = computed(
	() => words.find(({ id }) => id === deck.value.words) as CardWords
);

/** who to thank for the pictures and the words */
export const credits = computed(() => [deck.value.credit, deckWords.value.credit]);

/** who to thank for every deck, whichever is in use */
export const allCredits = [...decks, ...words].map(({ credit }) => credit);

const suitOf = (id: string): Suit | undefined =>
	id.match(/-of-(wands|cups|swords|coins)$/)?.[1] as Suit | undefined;

/** every card in the deck's own order */
export const cards = computed<Card[]>(() =>
	Object.entries(deck.value.cards).map(([id, card]) => ({
		id,
		suit: suitOf(id),
		...card,
		...deckWords.value.cards[id],
	}))
);

/** the trumps, then each suit by the deck's own name for it */
export const suits = computed(() => [
	{ name: 'Trumps', cards: cards.value.filter(card => !card.suit) },
	...(['wands', 'cups', 'swords', 'coins'] as Suit[]).map(suit => ({
		// 'Ace of Pentacles' is enough to know what a deck calls its coins
		name: deck.value.cards[`ace-of-${suit}`].title.split(' of ')[1],
		cards: cards.value.filter(card => card.suit === suit),
	})),
]);

export const getCard = (id: string): Card | undefined => cards.value.find(card => card.id === id);

/** the cards before and after this one, going round at the ends */
export function getNeighbours(id: string): { prev: Card; next: Card } {
	const all = cards.value;
	const index = all.findIndex(card => card.id === id);
	return {
		prev: all[(index - 1 + all.length) % all.length],
		next: all[(index + 1) % all.length],
	};
}

export function titleCard({ card, reversed }: DrawnCard): string {
	const title = getCard(card)?.title ?? card;
	return reversed ? `${title}, reversed` : title;
}

/** where to find a picture in each of its deck's sizes, and how large it comes */
export function getPicture(
	image: string,
	sizes: Deck['sizes']
): { src: string; srcset: string; width: number; height: number } {
	const files = sizes.map(([width]) => `${image}-${width}.webp`);
	const [width, height] = sizes[sizes.length - 1];
	return {
		src: files[files.length - 1],
		srcset: files.map((file, i) => `${file} ${sizes[i][0]}w`).join(', '),
		width,
		height,
	};
}
