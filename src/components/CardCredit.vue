<template lang="pug">
ul.ls
	li(v-for="credit in credits" :key="credit")
		p.font.alleft
			template(v-for="(part, index) in split(credit)" :key="index")
				AppLink._blank(v-if="part.to" :to="part.to") {{ part.text }}
				template(v-else) {{ part.text }}
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { credits } from '../composables/cards';
import AppLink from './AppLink.vue';

export default defineComponent({
	name: 'CardCredit',
	components: { AppLink },
	setup() {
		// credits are plain text, but for [links](https://like.this)
		const split = (credit: string): { text: string; to?: string }[] =>
			credit.split(/(\[[^\]]+\]\([^)]+\))/).map(part => {
				const [, text, to] = part.match(/^\[(.+)\]\((.+)\)$/) ?? [];
				return to ? { text, to } : { text: part };
			});
		return { credits, split };
	},
});
</script>
