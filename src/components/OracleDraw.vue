<template lang="pug">
#oracle_draw
	h2
		button.btn.naked.back(type="button" aria-label="Back" @click="goBack") ←
		span  Drawing the Answer…
	section
		blockquote
			h2 {{ cached.query.trim() }}
		.choose(v-if="!spread")
			h3.center Choose a spread
			button.btn.outline(
				v-for="choice in spreads"
				:key="choice.id"
				type="button"
				@click="cache('spread', choice.id)"
				)
				span.count {{ choice.places.length }}
				span.what
					| {{ choice.name }}
					small {{ choice.hint }}
		.shuffle(v-else)
			h3.center
				| Holding this question
				br
				| gently in mind
			button.deck(type="button" aria-label="Stop shuffling and deal" @click="deal")
				CardImage.back(v-for="n in 3" :key="n" :card="anyCard" facedown sizes="6rem")
			button.btn.over(type="button" @click="deal") Stop and deal
</template>

<script lang="ts">
import { computed, defineComponent, onMounted } from 'vue';
import VueScrollTo from 'vue-scrollto';
import { cards, deck } from '../composables/cards';
import { getSpread, spreads } from '../composables/spreads';
import { cache, cached, uncache } from '../store/cache';
import { drawCards } from '../utils/shuffle';
import CardImage from './CardImage.vue';

export default defineComponent({
	name: 'OracleDraw',
	components: { CardImage },
	setup() {
		const spread = computed(() => getSpread(cached.spread));
		const anyCard = computed(() => cards.value[0]);

		function deal() {
			if (!spread.value) return;
			const draw = drawCards(
				cards.value.map(({ id }) => id),
				spread.value.places.length,
				deck.value.symmetric
			);
			// the reading keeps its deck, and is saved with the moment it was dealt
			cache('draw', JSON.stringify(draw));
			cache('deck', deck.value.id);
			cache('moment', new Date().toISOString());
			uncache('turned');
			cache('step', 'turn');
		}

		function goBack() {
			if (spread.value) return uncache('spread');
			uncache('oracle');
			cache('step', 'query');
		}

		onMounted(() => VueScrollTo.scrollTo('#oracle_draw', 500));

		return { anyCard, cache, cached, deal, goBack, spread, spreads };
	},
});
</script>

<style lang="postcss" scoped>
.back {
	margin-right: 0.5rem;
	font-size: 1.2em;
	padding: 0.25rem;
}

h2 {
	margin: 1em 0 0.5em;
}

blockquote {
	border-left: 0;
}

.choose,
.shuffle {
	text-align: center;
}

/* leave small screens room for the deck and its button */
@media (max-width: 27rem) {
	blockquote h2 {
		font-size: 1.25rem;
		margin: 0;
	}

	h3 {
		margin: 0.5rem 0;
	}
}

.choose .btn {
	display: flex;
	align-items: center;
	gap: 1rem;
	width: 100%;
	max-width: 24rem;
	margin: 0.5rem auto;
	text-align: left;
}

.choose .count {
	flex: none;
	width: 2rem;
	font-size: 1.5rem;
	text-align: center;
}

.choose small {
	display: block;
}

.deck {
	display: block;
	position: relative;
	width: 6rem;
	margin: 1.5rem auto;
	padding: 0;
	border: 0;
	background: none;
	cursor: pointer;

	&:focus-visible {
		outline: 2px solid var(--flair);
		outline-offset: 0.5rem;
	}

	.card-image {
		box-shadow: 0 0 0.25rem var(--shade);
		animation: shuffle 1.2s var(--ease-in-out-quad) infinite;
	}

	.card-image + .card-image {
		position: absolute;
		top: 0;
		left: 0;
		animation-delay: -0.4s;
	}

	.card-image:last-child {
		animation-delay: -0.8s;
	}

	@media (prefers-reduced-motion: reduce) {
		.card-image {
			animation: none;
		}
	}
}

@keyframes shuffle {
	0%,
	100% {
		transform: none;
		z-index: 1;
	}
	25% {
		transform: translateX(-65%) rotate(-8deg);
		z-index: 1;
	}
	50% {
		transform: none;
		z-index: 0;
	}
	75% {
		transform: translateX(65%) rotate(8deg);
		z-index: 0;
	}
}
</style>
