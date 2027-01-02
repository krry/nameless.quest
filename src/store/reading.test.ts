import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cache, cached } from './cache';
import {
	canReview,
	clearReading,
	isOpen,
	mendDraw,
	openReading,
	readingDeck,
	resumeReading,
	reviewReading,
	sameReading,
} from './reading';

vi.mock('.', () => ({ set: vi.fn(), cfg: {} }));

const cast = { query: 'Who?', toss: '678987', moment: '2027-01-01T00:00:00.000Z' };
const drawn = {
	query: 'Who?',
	toss: '',
	moment: '2027-01-01T00:00:00.000Z',
	oracle: 'tarot' as const,
	spread: 'three',
	draw: [
		{ card: 'fool', reversed: false },
		{ card: 'ace-of-cups', reversed: true },
	],
};

describe('the reading in progress', () => {
	beforeEach(clearReading);

	it('knows a cast by its question and toss, whenever it was saved', () => {
		const later = { ...cast, moment: '2027-01-02T00:00:00.000Z' };
		expect(sameReading(cast, later)).toBe(true);
		expect(sameReading(cast, { ...later, oracle: 'yi' })).toBe(true);
		expect(sameReading(cast, { ...cast, toss: '777777' })).toBe(false);
	});

	it('tells draws apart by card, order, orientation, spread and moment', () => {
		const [fool, ace] = drawn.draw;
		expect(sameReading(drawn, { ...drawn, draw: [{ ...fool }, { ...ace }] })).toBe(true);
		expect(sameReading(drawn, { ...drawn, draw: [ace, fool] })).toBe(false);
		expect(sameReading(drawn, { ...drawn, draw: [fool, { ...ace, reversed: false }] })).toBe(false);
		expect(sameReading(drawn, { ...drawn, spread: 'other' })).toBe(false);
		expect(sameReading(drawn, { ...drawn, moment: '2027-01-02T00:00:00.000Z' })).toBe(false);
		expect(sameReading(drawn, { ...drawn, oracle: undefined })).toBe(false);
	});

	it.each([
		['cast', cast, drawn],
		['draw', drawn, cast],
	])('opens, recognises and clears a %s', (_, reading, other) => {
		expect(isOpen(reading)).toBe(false);
		openReading(other);
		openReading(reading);
		expect(isOpen(reading)).toBe(true);
		expect(isOpen(other)).toBe(false);
		clearReading();
		expect(isOpen(reading)).toBe(false);
		expect(cached.query + cached.toss + cached.draw + cached.oracle).toBe('');
	});

	it('recognises a reading left open before tarot arrived', () => {
		cache('query', cast.query);
		cache('toss', cast.toss);
		cache('step', 'response');
		expect(isOpen(cast)).toBe(true);
	});

	it('survives a garbled draw', () => {
		openReading(drawn);
		cache('draw', '{oops');
		expect(isOpen(drawn)).toBe(false);
	});

	it('draws again when what was drawn is unreadable, and only then', () => {
		openReading(drawn);
		mendDraw();
		expect(cached.step).toBe('response');
		cache('draw', JSON.stringify([{ card: 'the-joker', reversed: false }]));
		mendDraw();
		expect(cached.step).toBe('cast');
		openReading(cast);
		mendDraw();
		expect(cached.step).toBe('response');
	});

	it('forgets the deck and the turned cards when cleared', () => {
		openReading({ ...drawn, deck: 'soimoi' });
		cache('turned', '0,1');
		expect(cached.deck).toBe('soimoi');
		clearReading();
		expect(cached.deck + cached.turned).toBe('');
	});

	it('can be seen through another deck without changing its own', () => {
		const reading = { ...drawn, deck: 'soimoi' };
		openReading(reading);
		expect(readingDeck()).toBe('soimoi');
		cache('shown_deck', 'marseille');
		expect(readingDeck()).toBe('marseille');
		expect(cached.deck).toBe('soimoi');
		expect(isOpen(reading)).toBe(true);
		openReading(reading); // opened again, it's as it was drawn
		expect(readingDeck()).toBe('soimoi');
	});

	it('sets an unfinished reading aside to look back at another', () => {
		openReading(cast);
		cache('step', 'cast');
		reviewReading(drawn);
		expect(isOpen(drawn)).toBe(true);
		resumeReading(); // not while one is open
		expect(isOpen(drawn)).toBe(true);
		reviewReading({ ...drawn, query: 'Another?' }); // nor is it lost to a second look
		clearReading();
		resumeReading();
		expect([cached.query, cached.toss, cached.step, cached.oracle]).toEqual([
			cast.query,
			cast.toss,
			'cast',
			'',
		]);
		clearReading();
		resumeReading(); // it only comes back once
		expect(cached.query).toBe('');
	});

	it('only offers to show what was saved whole', () => {
		expect(canReview(cast)).toBe(true);
		expect(canReview(drawn)).toBe(true);
		expect(canReview({ ...cast, toss: '' })).toBe(false);
		expect(canReview({ ...drawn, draw: [] })).toBe(false);
		expect(canReview({ ...drawn, draw: [{ card: 'the-joker', reversed: false }] })).toBe(false);
	});
});
