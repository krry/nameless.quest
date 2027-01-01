<template lang="pug">
.telling
	h2.font
		router-link(:to="linkToCard(place.card)" title="The card's own page") {{ place.title }}
	p.font.place(v-if="position || place.meaning")
		| {{ position }}
		small(v-if="place.meaning") {{ place.meaning }}
	CardReading(:card="place.card" :reversed="place.reversed")
	slot
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { Card } from '../schema';
import { linkToCard } from '../composables/cards';
import CardReading from './CardReading.vue';

export interface DealtCard {
	card: Card;
	title: string;
	reversed: boolean;
	meaning?: string;
}

export default defineComponent({
	name: 'CardTelling',
	components: { CardReading },
	props: {
		place: {
			type: Object as PropType<DealtCard>,
			required: true,
		},
		position: {
			type: String,
			default: '',
		},
	},
	setup: () => ({ linkToCard }),
});
</script>

<style lang="postcss" scoped>
.telling {
	overflow-x: hidden;
	overflow-y: auto;
	overscroll-behavior-y: contain;
	box-sizing: border-box;
	padding: 1rem;
	text-align: center;
	background-color: var(--paper);
	border: 2px solid var(--flair);
	border-radius: 0.5rem;
}

.telling h2 {
	margin: 0;
	text-transform: var(--titles, none);
	font-size: 1.5rem;
	line-height: 1.2;
}

.telling h2 a {
	font: inherit;
	color: var(--link);
	text-decoration: underline;
	text-decoration-thickness: 1px;
	text-underline-offset: 0.2em;

	&:hover,
	&:focus-visible {
		color: var(--flair);
	}
}

.page .telling .place {
	margin: 0.25rem 0 0;
	font-size: 1rem;
	line-height: 1.3;
	text-align: center;
}

small {
	display: block;
}

.telling :deep(section) {
	margin: 1rem 0 0;
	padding: 0;
	border: 0;
	background: none;
	box-shadow: none;
}

.telling :deep(.text) {
	font-size: 1rem;
	line-height: 1.4;
}

/* the card's name comes first, then its gist, then the two sides of it */
.page .telling :deep(.message) {
	margin: 0.75rem 0 0;
	font-size: 1.125rem;
}

.page .telling :deep(section h2),
.telling :deep(summary) {
	margin: 0;
	font-size: 1.125rem;
	text-align: left;
}

.page .telling :deep(section h2) {
	color: var(--flair);
}

.telling :deep(.fortune) {
	margin-top: 1rem;
}

.telling :deep(section p),
.telling :deep(section ul) {
	margin: 0.25rem 0 0;
}
</style>
