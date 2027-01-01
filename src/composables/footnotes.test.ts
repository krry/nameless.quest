import { beforeEach, describe, expect, it } from 'vitest';
import { cfg } from '../store';
import { activeTheme, deckOut, deckTheme } from '../store/theme';
import { chooseDeck, decks } from './cards';
import { getFootnotes } from './footnotes';

const read = (aboutChanges = false) =>
	Object.fromEntries(getFootnotes(aboutChanges).map(({ label, value }) => [label, value]));

describe('footnotes', () => {
	beforeEach(() => {
		cfg.manpo = cfg.gendy = false;
		activeTheme.value = 'xuan';
		deckOut.value = deckTheme.value = '';
		chooseDeck('soimoi');
	});

	it('covers both oracles where the page is about neither', () => {
		expect(read()).toEqual({
			Changes: 'Wilhelm-Baynes, genderless',
			Deck: 'Soimoi',
			Meanings: 'Mark McElroy',
			Theme: 'Xuan',
		});
	});

	it('leaves the cards out of the Changes', () => {
		expect(Object.keys(read(true))).toEqual(['Changes', 'Theme']);
	});

	it('links to the full text by manpo once it is chosen', () => {
		cfg.manpo = true;
		const [changes] = getFootnotes(true);
		expect(changes.value).toContain('manpo');
		expect(changes.source).toBe('https://askyi.app/i-ching-pdf/');
	});

	it('names the deck on the table, even if another is in use', () => {
		deckOut.value = 'marseille';
		deckTheme.value = 'smith-waite';
		expect(read()).toEqual({
			Deck: 'Tarot de Marseille',
			Meanings: 'Yoav Ben-Dov',
			Theme: 'Smith-Waite',
		});
	});

	it('has a source for every deck and its words', () => {
		decks.forEach(({ id }) => {
			deckOut.value = id;
			const sources = getFootnotes(false).slice(0, 2);
			sources.forEach(({ source }) => expect(source).toMatch(/^https:/));
		});
	});
});
