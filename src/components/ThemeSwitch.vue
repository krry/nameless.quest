<template lang="pug">
button.btn.outline.theme-switch(
  :class="'font ' + size"
  @click.stop="change"
	tabindex="0"
  ) {{ name + ' ' }}
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';
import { RouteLocationRaw, useRoute, useRouter } from 'vue-router';
import { chooseDeck, decks } from '../composables/cards';
import { cache, cached } from '../store/cache';
import { activeTheme, deckOut, deckTheme, matchDeck, nextTheme } from '../store/theme';
import { getTheme } from '../constants';
import { after } from '../utils';

export default defineComponent({
	name: 'ThemeSwitch',
	props: {
		size: {
			type: String,
			default: 'md',
		},
	},
	setup() {
		const route = useRoute();
		const router = useRouter();

		function change() {
			if (!deckOut.value) return nextTheme();
			// the next deck comes out, in its own colours
			const { id } = after(decks, ({ id }) => id === deckOut.value);
			matchDeck();
			// a reading is only seen through it, and is still the one that was drawn
			if (route.name === 'oracle' && cached.step !== 'cast') return cache('shown_deck', id);
			chooseDeck(id);
			// a link from a reading may have asked for another
			if (route.query.deck) router.replace({ ...route, query: {} } as RouteLocationRaw);
		}

		return {
			change,
			name: computed(() => getTheme(deckTheme.value || activeTheme.value)?.name),
		};
	},
});
</script>

<style lang="postcss">
.theme-switch::after {
	content: var(--theme-icons);
}

button.btn.theme-switch {
	color: var(--link);
	border-color: var(--glow);
	background: var(--ground);
}

button.btn.theme-switch:hover,
button.btn.theme-switch:focus {
	color: var(--flair);
	border-color: var(--flair);
	background: var(--silk);
	transform: scale(1.05);
}

.icon {
	font-size: inherit;
	display: inline-block;
}
</style>
