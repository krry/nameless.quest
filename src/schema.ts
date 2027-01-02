// types and defaults

export const defTheme = 'xuan';

export interface Hexaname {
	chinese: string;
	pinyin: string;
	english: string;
}

export interface Gram {
	position: number;
	meaning: string;
	ruler?: string;
}

export interface TrigramPair {
	above: number;
	below: number;
}

export interface Trigram {
	trigram: string;
	name: {
		en: string;
		zh: string;
		pn: string;
	};
}

export interface Hexagram {
	binary: string;
	hexagram: string;
	kingwen: number;
	names: Hexaname;
	octal: string;
	trigramPair: TrigramPair;
	judgment: string;
	images: string; // Wilhelm only
	brief?: string; // manpo only
	lines: Gram[];
}

export const defHex: Hexagram = {
	binary: '0b000012', // "0b010101"
	octal: '78', // "[0-7][0-7]", e.g., 43
	hexagram: '䷆', // unicode glyph \4dc0 to \4dff
	kingwen: 0, // decimal 1 to 64
	names: {
		chinese: '師', // 1 or 2 hanzi characters
		pinyin: 'shī', // 1 or 2 transliterated words
		english: 'The Metamorphosis', // up to 4 words, maybe parenthetical
	},
	trigramPair: {
		above: 0, // 1 to 8, indicating a bagua or trigram
		below: 2,
	},
	judgment:
		'Gewöhnlich glaubt der Mensch, wenn er gut gezogen, Wird selbst ein weiser Mann gewogen. Hier ist des Volkes wahrer Himmel, Zufrieden jauchzet groß und klein, Hier bin ich nicht; doch viel ist mir bewusst. Es irrt der Mensch, wenn er sie beim Kragen hätte.',
	images:
		'Ich bin von je der Ordnung Freund gewesen. Ich bin Ein Teil von jener Kraft, Die stets das Gute schafft. Ich bin von je der Ordnung Freund gewesen.',
	lines: [
		{
			position: 5,
			meaning:
				'Vom Rechte, das mit Recht; denn alles, was ihr Sünde, Zerstörung, kurz das Böse will und stets das Gute schafft.',
			ruler: 'gobernding',
		},
	],
};

export type Suit = 'wands' | 'cups' | 'swords' | 'coins';

// cards go by the same ids in every deck: 'strength', 'ace-of-cups'

/** what a deck says of its own cards: pictures, titles and numbers */
export interface Deck {
	id: string;
	name: string;
	words: string; // id of the words that go with it
	source: string; // where it came from, linked to from the footer
	credit: string;
	back: string; // like a card's image
	sizes: [width: number, height: number][]; // smallest first
	symmetric?: string[]; // ids of cards that look the same upside down, so are never reversed
	cards: Record<string, DeckCard>;
}

export interface DeckCard {
	number: string; // '' where the card has none
	title: string;
	printed?: string; // what the card itself says, if it isn't the title
	image: string; // '/cards/deck/fool', to which '-293.webp' is added for each width
}

/** what the cards mean, apart from any deck */
export interface CardWords {
	id: string;
	name: string;
	sides?: string[]; // what they call the two sides, if not Light and Shadow
	source: string; // where it came from, linked to from the footer
	credit: string;
	cards: Record<string, CardMeaning>;
}

export interface CardMeaning {
	keywords: string[];
	light: string[];
	shadow: string[]; // empty where a card says much the same upside down
	fortune: string[];
	message?: string;
}

export interface Card extends DeckCard, CardMeaning {
	id: string;
	sides: string[];
	deck: Deck;
	suit?: Suit; // trumps have none
}

export interface Spread {
	id: string;
	name: string;
	hint: string; // what it is good for
	places: Place[];
}

/** where a card sits in a spread, and what it speaks of */
export interface Place {
	name: string;
	meaning?: string;
	column: number; // from 1
	row: number; // from 1
	crossing?: boolean; // lies sideways over the card already there
}

export interface DrawnCard {
	card: string; // a card's id, like 'ace-of-cups'
	reversed: boolean;
}

export interface Roll {
	id: string; // UUID (primary key)
	user_id: string; // UUID (references auth.users)
	query: string;
	toss: string; // empty for a tarot reading
	oracle?: 'yi' | 'tarot'; // missing means 'yi'
	spread?: string;
	draw?: DrawnCard[];
	deck?: string; // the id of the deck it was drawn from
	notes?: string;
	moment: string; // ISO 8601 timestamp
	created_at?: string; // ISO 8601 timestamp
	updated_at?: string; // ISO 8601 timestamp
}

export const defRoll: Roll = {
	id: '',
	user_id: '',
	query: '',
	toss: '',
	moment: new Date().toISOString(),
	notes: '',
};

export interface Quad {
	yPos: string;
	xPos: string;
	edge: string;
	middle: string;
}

export const defQuad: Quad = {
	yPos: '',
	xPos: '',
	edge: '',
	middle: '',
};

export interface Person {
	name: string;
	face: string;
	location: Geolocation;
}

export interface Enquiry {
	time: Date;
	user: Person;
	query: string;
	roll: Roll;
}

export interface Bounds {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

export const defBounds: Bounds = {
	top: 120,
	right: 240,
	bottom: 240,
	left: 120,
};

export interface Token {
	val: string;
	expiration: number;
}

export const defToken: Token = {
	val: 'holytokenstringsbatman1234567',
	expiration: 1610861293901,
};

export interface User {
	id: symbol;
	email: string;
	authd: boolean;
	token: Token;
}

export const defUser: User = {
	id: Symbol('human.name@domain.tld'),
	email: 'human.name@domain.tld',
	authd: true,
	token: defToken,
};
