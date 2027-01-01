import { ref } from 'vue';
import { cfg } from '../store';

/** the left edge of the page, in pixels, for the curtain's pull to line up with */
export const edge = ref<number>();

export function open(): void {
	cfg.curtain = true;
}

export function close(): void {
	cfg.curtain = false;
}

export function toggle(): void {
	cfg.curtain = !cfg.curtain;
}
