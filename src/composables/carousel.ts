// a row that goes round for ever. Places are whole numbers in either direction, and what is shown
// at each comes round again every `count` places

/** which thing is at a place */
export const atPlace = (place: number, count: number): number => ((place % count) + count) % count;

/** the nearest place to this one that shows a thing */
export function nearestPlace(place: number, index: number, count: number): number {
	const ahead = atPlace(index - place, count);
	return place + (ahead > count / 2 ? ahead - count : ahead);
}

/** how many places a swipe moves by: one if it went far or fast enough, and never more */
export function settle(moved: number, width: number, milliseconds: number): number {
	const far = Math.abs(moved) > width * 0.35;
	const fast = Math.abs(moved) > 16 && Math.abs(moved) / Math.max(milliseconds, 1) > 0.3;
	if (!far && !fast) return 0;
	return moved < 0 ? 1 : -1; // dragging to the left brings on what's to the right
}
