<template lang="pug">
.telling
	h2.font {{ place.title }}
	p.font.place(v-if="position || place.meaning")
		| {{ position }}
		small(v-if="place.meaning") {{ place.meaning }}
	CardReading(:card="place.card" :reversed="place.reversed")
	router-link.btn.naked(:to="linkToCard(place.card)") See the card's own page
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
	font-size: 1.25rem;
	line-height: 1.2;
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
}

.telling :deep(.text) {
	font-size: 1rem;
	line-height: 1.4;
}

.telling :deep(section p),
.telling :deep(section ul) {
	margin: 0.25rem 0 0;
}

.btn {
	margin: 1rem 0 0;
	font-size: 0.9rem;
}
</style>
