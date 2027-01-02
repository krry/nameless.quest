<template lang="pug">
Page.font.center#card(:theme="card.deck.id")
	nav.flex.btw.whole(aria-label="Other cards")
		router-link.btn.naked.skinny(:to="linkToCard(prev)" :aria-label="'Previous: ' + prev.title") ⇜
		router-link.btn.naked.skinny(:to="{ name: 'cards' }") All cards
		router-link.btn.naked.skinny(:to="linkToCard(next)" :aria-label="'Next: ' + next.title") ⇝
	CardImage(:key="card.id" :card="card")
	h1.font.xxl.name {{ card.title }}
	p.printed.font.md.alcenter(v-if="printed") {{ printed }}
	CardReading(:card="card")
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, onUnmounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Card } from '../schema';
import { fetchPicture, getCard, getNeighbours, linkToCard } from '../composables/cards';
import CardImage from '../components/CardImage.vue';
import CardReading from '../components/CardReading.vue';
import Page from '../components/Page.vue';

export default defineComponent({
	name: 'CardPage',
	components: { CardImage, CardReading, Page },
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

		// so that neither neighbour starts out as a blank. The card itself comes first
		const pictures: HTMLImageElement[] = [];
		watch(
			card,
			async shown => {
				const { image, ready } = fetchPicture(shown);
				await ready;
				if (card.value !== shown) return;
				pictures.splice(
					0,
					pictures.length,
					image,
					...[next.value, prev.value].map(near => fetchPicture(near).image)
				);
			},
			{ immediate: true }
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
	text-transform: var(--titles, none);
}

.page p.printed {
	margin: 0.25em 0 0;
}
</style>
