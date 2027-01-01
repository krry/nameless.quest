import { afterEach, describe, expect, it } from 'vitest';
import { cfg } from '../store';
import { useHexagrams } from './hexagrams';

const { getHexagrams, getHexagramByWen, getHexagramByBin, getEnglishNameByBin } = useHexagrams();

describe('choosing a translation', () => {
	afterEach(() => {
		cfg.manpo = false;
		cfg.gendy = false;
	});

	it('reads Wilhelm by default', () => {
		const hex = getHexagramByWen('1');
		expect(hex.judgment).toContain('sublime success');
		expect(hex.images).toContain('superior one');
		expect(hex.brief).toBeUndefined();
	});

	it('switches to manpo, keeping the glyphs and numbers', () => {
		const wilhelm = getHexagramByWen('62');
		cfg.manpo = true;
		const manpo = getHexagramByWen('62');
		expect(manpo.names.english).toBe('Small Exceeding');
		expect(manpo.names.chinese).toBe(wilhelm.names.chinese);
		expect(manpo.binary).toBe(wilhelm.binary);
		expect(manpo.judgment).not.toBe(wilhelm.judgment);
		expect(getEnglishNameByBin(manpo.binary)).toBe('Small Exceeding');
		expect(getHexagramByBin(manpo.binary)).toBe(manpo);
	});

	it('has a manpo text for every part of every hexagram', () => {
		cfg.manpo = true;
		const all = [...getHexagrams(true).values()];
		expect(all.map(h => h.kingwen)).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));
		all.forEach(h => {
			expect(h.judgment).toBeTruthy();
			expect(h.brief).toBeTruthy();
			expect(h.lines).toHaveLength(h.kingwen < 3 ? 7 : 6);
			h.lines.forEach((line, i) => {
				expect(line.position).toBe(i + 1);
				expect(line.meaning).toBeTruthy();
			});
		});
	});
});
