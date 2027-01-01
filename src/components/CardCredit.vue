<template lang="pug">
.credits
	p.credit.font.sm.alcenter(v-for="credit in credits" :key="credit")
		template(v-for="(part, index) in split(credit)" :key="index")
			app-link(v-if="part.startsWith('http')" :to="part") {{ part.replace(/^https?:\/\/|\/$/g, '') }}
			template(v-else) {{ part }}
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { credits } from '../composables/cards';
import AppLink from './AppLink.vue';

export default defineComponent({
	name: 'CardCredit',
	components: { AppLink },
	setup() {
		// credits are plain text, so their addresses are picked out to be links
		const split = (credit: string): string[] => credit.split(/(https?:\/\/[^\s)]+)/);
		return { credits, split };
	},
});
</script>

<style lang="postcss" scoped>
.credit {
	overflow-wrap: anywhere;
}
</style>
