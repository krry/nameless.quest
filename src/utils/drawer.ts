import { cfg } from '../store';

export function open(): void {
	cfg.drawer = true;
}

export function close(): void {
	cfg.drawer = false;
}

export function toggle(): void {
	cfg.drawer = !cfg.drawer;
}
