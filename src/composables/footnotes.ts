import { computed, ComputedRef } from 'vue';
import { useRoute } from 'vue-router';
import { Deck } from '../schema';
import { getTheme } from '../constants';
import { cfg } from '../store';
import { cached } from '../store/cache';
import { activeTheme, deckOut, deckTheme } from '../store/theme';
import { deck, decks, wordsFor } from './cards';

export interface Footnote {
	label: string;
	value: string;
	source?: string;
}

const changesNote = (): Footnote =>
	cfg.manpo
		? {
				label: 'Changes',
				value: 'The Ask Yi I Ching, translated by manpo',
				source: 'https://askyi.app/i-ching-pdf/',
		  }
		: {
				label: 'Changes',
				value: cfg.gendy ? 'Wilhelm-Baynes' : 'Wilhelm-Baynes, genderless',
				source: 'http://hexadecimal.uoregon.edu/ching/src.html',
		  };

const deckNotes = (deck: Deck): Footnote[] => {
	const words = wordsFor(deck);
	return [
		{ label: 'Deck', value: deck.name, source: deck.source },
		{ label: 'Meanings', value: words.name, source: words.source },
	];
};

/** what the page is set in, and whose work that is. Both oracles, where the page is about neither */
export function getFootnotes(aboutChanges: boolean): Footnote[] {
	const out = decks.find(({ id }) => id === deckOut.value);
	const theme = getTheme(deckTheme.value || activeTheme.value);
	return [
		...(out ? [] : [changesNote()]),
		...(aboutChanges && !out ? [] : deckNotes(out ?? deck.value)),
		...(theme ? [{ label: 'Theme', value: theme.name }] : []),
	];
}

export function useFootnotes(): ComputedRef<Footnote[]> {
	const route = useRoute();
	return computed(() => {
		const { name } = route;
		const casting =
			name === 'oracle' && cached.oracle !== 'tarot' && ['cast', 'response'].includes(cached.step);
		return getFootnotes(name === 'changes' || name === 'change' || casting);
	});
}
