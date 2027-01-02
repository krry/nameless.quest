<template lang="pug">
nav.flex.col
	ul.site-nav
		li
			router-link.btn.outline(
				:to="{ name: 'oracle' }"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 100 125")
					IconMiracle
				span Oracle
		li
			router-link.btn.naked(
				:to="{ name: grid }"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 100 100")
					IconCards
				span Decks
		li
			router-link.btn.naked(
				:to="{ name: 'history' }"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconSpellBook
				span History
		li
			router-link.btn.naked(
				:to="{ name: 'options' }"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconCauldron
				span Options
</template>

<script lang="ts">
import { computed, defineComponent, watch } from 'vue';
import { useRoute } from 'vue-router';
import { cache, cached } from '../store/cache';
import { deckOut } from '../store/theme';
import IconBase from '../icons/IconBase.vue';
import IconMiracle from '../icons/IconMiracle.vue';
import IconCauldron from '../icons/IconCauldron.vue';
import IconCards from '../icons/IconCards.vue';
import IconSpellBook from '../icons/IconSpellBook.vue';

export default defineComponent({
	name: 'SiteNav',
	components: {
		IconBase,
		IconMiracle,
		IconCauldron,
		IconCards,
		IconSpellBook,
	},
	setup() {
		const route = useRoute();
		watch(
			() => route.path,
			path => {
				const [, grid] = path.match(/^\/(changes|cards)\b/) ?? [];
				if (grid) cache('grid', grid);
			},
			{ immediate: true }
		);
		// the cards while they're out, or else whichever was looked at last
		const grid = computed(() => (deckOut.value ? 'cards' : cached.grid || 'changes'));
		return { grid };
	},
});
</script>

<style lang="postcss" scoped>
.site-nav li:before {
	display: none;
}

nav {
	--row: 3rem;
}

nav ul.site-nav {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.75rem;

	@media (min-width: 48rem) {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
}

nav ul,
nav li {
	display: block;
	list-style: none;
	margin: 0;
	padding: 0;
	color: var(--ink);
}

nav .btn {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	height: var(--row);
	line-height: calc(var(--row) - 4px);
	margin: 0;
	padding: 0 0.25rem;
	font-size: 0.875rem;

	@media (min-width: 24rem) {
		padding: 0 0.5rem;
	}

	@media (min-width: 64rem) {
		font-size: 0.9375rem;
	}

	--font-casual: 0.75;
	--font-mono: 0;
	--font-weight: 555;
	text-decoration: none;
	white-space: nowrap;
}

nav .btn svg {
	--brand: var(--ground); /* fills the front card */

	width: 1.75rem;
	height: calc(var(--row) * 0.6);
	margin-right: 0.375rem;
}
</style>
