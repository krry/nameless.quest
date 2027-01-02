import { beforeEach, describe, expect, it, vi } from 'vitest';

const load = async () => {
	const { deck } = await import('../composables/cards');
	const { activeTheme } = await import('./theme');
	return [deck.value.id, activeTheme.value];
};

describe('what everyone starts with', () => {
	beforeEach(() => {
		localStorage.clear();
		vi.resetModules();
	});

	it('is Soimoi and Xuan', async () => {
		expect(await load()).toEqual(['soimoi', 'xuan']);
	});

	it('gives way to what was chosen', async () => {
		localStorage.setItem('tarot_deck', 'marseille');
		localStorage.setItem('theme', 'sea');
		expect(await load()).toEqual(['marseille', 'sea']);
	});

	it('remembers a choice made with the old switch', async () => {
		localStorage.setItem('soimoi', 'false');
		expect((await load())[0]).toBe('marseille');
	});

	it('stands in for anything unknown', async () => {
		localStorage.setItem('tarot_deck', 'thoth');
		localStorage.setItem('theme', 'plaid');
		expect(await load()).toEqual(['soimoi', 'xuan']);
	});
});
