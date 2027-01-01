<template lang="pug">
.credits
	p.credit.font.sm.alcenter(v-for="credit in deck ? creditsFor(deck) : allCredits" :key="credit")
		template(v-for="(part, index) in split(credit)" :key="index")
			app-link(v-if="part.startsWith('http')" :to="part") {{ decodeURI(part).replace(/^https?:\/\/|\/$/g, '') }}
			template(v-else) {{ part }}
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Deck } from '../schema';
import { allCredits, creditsFor } from '../composables/cards';
import AppLink from './AppLink.vue';

export default defineComponent({
	name: 'CardCredit',
	components: { AppLink },
	props: {
		// whose makers to thank, or every deck's when left out
		deck: {
			type: Object as PropType<Deck>,
			default: undefined,
		},
	},
	setup() {
		// credits are plain text, so their addresses are picked out to be links
		const split = (credit: string): string[] => credit.split(/(https?:\/\/[^\s)]+)/);
		return { allCredits, creditsFor, decodeURI, split };
	},
});
</script>

<style lang="postcss" scoped>
.credit {
	overflow-wrap: anywhere;
}
</style>
