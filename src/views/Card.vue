<template lang="pug">
Page.font.center#card
	nav.flex.btw.whole(aria-label="Other cards")
		router-link.btn.naked.skinny(:to="linkToCard(prev)" :aria-label="'Previous: ' + prev.title") ⇜
		router-link.btn.naked.skinny(:to="{ name: 'cards' }") All cards
		router-link.btn.naked.skinny(:to="linkToCard(next)" :aria-label="'Next: ' + next.title") ⇝
	CardImage(:key="card.id" :card="card")
	h1.font.xxl.name {{ card.title }}
	p.printed.font.md.alcenter(v-if="printed") {{ printed }}
	CardReading(:card="card")
	CardCredit(:deck="card.deck")
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { Card } from '../schema';
import { getCard, getNeighbours, linkToCard } from '../composables/cards';
import CardCredit from '../components/CardCredit.vue';
import CardImage from '../components/CardImage.vue';
import CardReading from '../components/CardReading.vue';
import Page from '../components/Page.vue';

export default defineComponent({
	name: 'CardPage',
	components: { CardCredit, CardImage, CardReading, Page },
	props: {
		id: {
			type: String,
			required: true,
		},
		// the one in use, unless the link came from a reading with another
		deck: {
			type: String,
			default: undefined,
		},
	},
	setup(props) {
		const router = useRouter();
		// the route's guard has already turned unknown cards away
		const card = computed(() => getCard(props.id, props.deck) as Card);
		const prev = computed(() => getNeighbours(card.value).prev);
		const next = computed(() => getNeighbours(card.value).next);
		// what the card itself says, in its own numerals and spelling
		const printed = computed(() =>
			[card.value.number, card.value.printed].filter(Boolean).join(' · ')
		);

		function onArrow(e: KeyboardEvent) {
			if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			if (e.key === 'ArrowLeft') router.push(linkToCard(prev.value));
			if (e.key === 'ArrowRight') router.push(linkToCard(next.value));
		}

		onMounted(() => window.addEventListener('keydown', onArrow));
		onUnmounted(() => window.removeEventListener('keydown', onArrow));

		return { card, prev, next, printed, linkToCard };
	},
});
</script>

<style lang="postcss" scoped>
nav {
	margin-bottom: 1rem;
}

.page h1.name {
	margin: 1rem 0 0;
}

.page p.printed {
	margin: 0.25em 0 0;
}
</style>
