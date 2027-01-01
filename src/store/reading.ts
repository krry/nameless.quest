import { DrawnCard, Roll } from '../schema';
import { cache, cached, uncache } from './cache';

/** the reading in progress on the Oracle, whichever oracle was asked */

export type Reading = Pick<Roll, 'query' | 'toss' | 'moment' | 'oracle' | 'spread' | 'draw'>;

const READING_KEYS = ['query', 'toss', 'step', 'oracle', 'spread', 'draw', 'moment'];

const parseDraw = (stored: string): DrawnCard[] => {
	try {
		const draw = JSON.parse(stored);
		return Array.isArray(draw) ? draw : [];
	} catch {
		return [];
	}
};

const sameDraw = (a: DrawnCard[] = [], b: DrawnCard[] = []): boolean =>
	a.length === b.length &&
	a.every((drawn, i) => drawn.card === b[i].card && drawn.reversed === b[i].reversed);

/**
 * A cast is known by its question and toss. The same few cards can honestly turn up twice
 * for one question, so a draw is also known by the moment it was made.
 */
export function sameReading(a: Reading, b: Reading): boolean {
	const oracle = a.oracle ?? 'yi';
	if (oracle !== (b.oracle ?? 'yi') || a.query !== b.query) return false;
	if (oracle === 'yi') return a.toss === b.toss;
	return a.moment === b.moment && a.spread === b.spread && sameDraw(a.draw, b.draw);
}

export function clearReading(): void {
	READING_KEYS.forEach(uncache);
}

/** is this the finished reading now showing on the Oracle? */
export function isOpen(reading: Reading): boolean {
	if (cached.step !== 'response') return false;
	return sameReading(reading, {
		query: cached.query,
		toss: cached.toss,
		moment: cached.moment,
		oracle: cached.oracle === 'tarot' ? 'tarot' : 'yi',
		spread: cached.spread || undefined,
		draw: parseDraw(cached.draw),
	});
}

/** show a finished reading on the Oracle */
export function openReading(reading: Reading): void {
	clearReading();
	if (reading.query) cache('query', reading.query);
	if (reading.oracle === 'tarot') {
		cache('oracle', 'tarot');
		cache('moment', reading.moment);
		if (reading.spread) cache('spread', reading.spread);
		cache('draw', JSON.stringify(reading.draw ?? []));
	} else {
		cache('toss', reading.toss);
	}
	cache('step', 'response');
}
