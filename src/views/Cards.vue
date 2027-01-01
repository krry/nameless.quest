<template lang="pug">
Page.cards
	GridSwitch
	h1.head.xxl Cards
	section.suit(v-for="suit in suits" :key="suit.name")
		h2.font.lg {{ suit.name }}
		ul(:class="{captioned}")
			li(v-for="card in suit.cards" :key="card.id")
				router-link(:to="{ name: 'card', params: { id: card.id } }")
					CardImage(:card="card" lazy sizes="(min-width: 48rem) 7rem, 28vw")
					span.caption.font(v-if="captioned") {{ card.title }}
	CardCredit(:deck="deck")
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';
import { cards, deck, suits } from '../composables/cards';
import CardCredit from '../components/CardCredit.vue';
import CardImage from '../components/CardImage.vue';
import GridSwitch from '../components/GridSwitch.vue';
import Page from '../components/Page.vue';

export default defineComponent({
	name: 'CardsPage',
	components: { CardCredit, CardImage, GridSwitch, Page },
	setup() {
		// some decks print the names on the cards, the rest need them written below
		const captioned = computed(() => !cards.value.some(card => card.printed));
		return { captioned, deck, suits };
	},
});
</script>

<style lang="postcss" scoped>
section.suit {
	width: 100%;
	margin: 1rem 0;
	padding: 0;
	border: 0;
}

ul {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 0.5rem;
	margin: 0;
	padding: 0;
	list-style: none;

	&.captioned {
		grid-template-columns: repeat(3, 1fr);
	}

	@media (min-width: 48rem) {
		&,
		&.captioned {
			grid-template-columns: repeat(5, 1fr);
		}
		gap: 1rem;
	}
}

li {
	margin: 0;
	padding: 0;
}

.caption {
	display: block;
	margin: 0.25rem 0 0.5rem;
	font-size: 0.8rem;
	line-height: 1.2;
	text-align: center;
}

a {
	display: block;
	border-radius: 0.5rem;
	transition: transform var(--beat);

	&:hover,
	&:focus {
		transform: scale(1.04);
		outline: 2px solid var(--flair);
	}
}
</style>
