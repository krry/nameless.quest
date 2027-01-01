import { existsSync, readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';
import { CARD_THEMES, THEMES } from './constants';
import { decks } from './composables/cards';

describe('the themes', () => {
	const main = readFileSync('src/assets/styles/main.css', 'utf8');

	it.each([...THEMES, ...CARD_THEMES].map(theme => [theme.title, theme]))(
		'%s can be worn',
		(title, theme) => {
			const file = `src/assets/styles/themes/${title}.css`;
			expect(existsSync(file)).toBe(true);
			expect(main).toContain(`themes/${title}.css`);
			const css = readFileSync(file, 'utf8');
			expect(css).toContain(`[data-theme='${title}']`);
			expect(CARD_THEMES.includes(theme)).toBe(css.includes('--cloth:')); // velvet to lay cards on
			// without photographs, it has to bring a backdrop
			expect(!theme.bgs).toBe(css.includes('main.desk'));
		}
	);

	it('keep the cards apart from the Changes, with one for every deck', () => {
		const forCards = CARD_THEMES.map(({ title }) => title);
		expect(forCards).toEqual(decks.map(({ id }) => id));
		expect(THEMES.filter(({ title }) => forCards.includes(title))).toEqual([]);
	});
});
