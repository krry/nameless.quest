import { computed, ref } from 'vue';
import { RouteLocationRaw } from 'vue-router';
import { Card, CardWords, Deck, DrawnCard, Suit } from '../schema';
import marseille from '../data/tarot/marseille/deck.json';
import benDov from '../data/tarot/marseille/words.json';
import soimoi from '../data/tarot/soimoi/deck.json';
import mcElroy from '../data/tarot/soimoi/words.json';
import smithWaite from '../data/tarot/smith-waite/deck.json';
import waite from '../data/tarot/smith-waite/words.json';

// each deck names the words that go with it, and both know a card by the same id
export const decks = [marseille, smithWaite, soimoi] as unknown as Deck[];
const words: CardWords[] = [benDov, waite, mcElroy];

// for anyone who hasn't chosen one
const DEFAULT = 'soimoi';

// 'soimoi' was a switch of its own when there were only two decks, so off meant the other one
const KEY = 'tarot_deck';
const chosen = ref(
	localStorage.getItem(KEY) ?? (localStorage.getItem('soimoi') === 'false' ? 'marseille' : DEFAULT)
);

export function chooseDeck(id: string): void {
	localStorage.setItem(KEY, id);
	chosen.value = id;
}

/** the deck in use: the only place that chooses one */
export const deck = computed<Deck>(
	() =>
		decks.find(({ id }) => id === chosen.value) ?? (decks.find(({ id }) => id === DEFAULT) as Deck)
);

export const wordsFor = (deck: Deck): CardWords =>
	words.find(({ id }) => id === deck.words) as CardWords;

/** who to thank for each deck's pictures and words, whichever is in use */
export const credits = decks.flatMap(deck => [deck.credit, wordsFor(deck).credit]);

const suitOf = (id: string): Suit | undefined =>
	id.match(/-of-(wands|cups|swords|coins)$/)?.[1] as Suit | undefined;

// every deck's cards, in its own order
const cardsByDeck = new Map<string, Card[]>(
	decks.map(deck => [
		deck.id,
		Object.entries(deck.cards).map(([id, card]) => ({
			id,
			deck,
			suit: suitOf(id),
			sides: wordsFor(deck).sides ?? ['Light', 'Shadow'],
			...card,
			...wordsFor(deck).cards[id],
		})),
	])
);

/** the cards of a deck, or of the one in use. A reading keeps the deck it was drawn from */
const cardsOf = (deckId = ''): Card[] =>
	cardsByDeck.get(deckId) ?? (cardsByDeck.get(deck.value.id) as Card[]);

/** every card of the deck in use */
export const cards = computed(() => cardsOf());

/** the trumps, then each suit by the deck's own name for it */
export const suits = computed(() => [
	{ name: 'Trumps', cards: cards.value.filter(card => !card.suit) },
	...(['wands', 'cups', 'swords', 'coins'] as Suit[]).map(suit => ({
		// 'Ace of Pentacles' is enough to know what a deck calls its coins
		name: deck.value.cards[`ace-of-${suit}`].title.split(' of ')[1],
		cards: cards.value.filter(card => card.suit === suit),
	})),
]);

export const getCard = (id: string, deckId?: string): Card | undefined =>
	cardsOf(deckId).find(card => card.id === id);

/** the cards before and after this one in its deck, going round at the ends */
export function getNeighbours({ id, deck }: Card): { prev: Card; next: Card } {
	const all = cardsOf(deck.id);
	const index = all.findIndex(card => card.id === id);
	return {
		prev: all[(index - 1 + all.length) % all.length],
		next: all[(index + 1) % all.length],
	};
}

/** the card's page, naming its deck only if that isn't the one in use */
export const linkToCard = ({ id, deck: { id: deckId } }: Card): RouteLocationRaw => ({
	name: 'card',
	params: { id },
	query: deckId === deck.value.id ? {} : { deck: deckId },
});

export function titleCard({ card, reversed }: DrawnCard, deckId?: string): string {
	const title = getCard(card, deckId)?.title ?? card;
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

/** never larger than the picture itself, nor than reads well on a page */
export const widestFor = (deck: Deck): number =>
	Math.min(deck.sizes[deck.sizes.length - 1][0], 384);

/** how wide a card is shown on a page of its own, for the browser to pick a file by */
export const sizesFor = (deck: Deck): string => `min(100vw, ${widestFor(deck)}px)`;

/** has a card's picture ready before it's shown. Keep hold of the image for as long as it might
 * be wanted, because a browser may drop a picture that nothing refers to */
export function fetchPicture(
	{ image: name, deck }: Card,
	sizes = sizesFor(deck)
): { image: HTMLImageElement; ready: Promise<void> } {
	const image = new Image();
	image.sizes = sizes; // before srcset, which starts the fetching
	image.srcset = getPicture(name, deck.sizes).srcset;
	// if it fails, it will be tried again when shown
	return { image, ready: image.decode().catch(() => undefined) };
}
