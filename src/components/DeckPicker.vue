<template lang="pug">
fieldset.decks
	legend.font.md.thicc Tarot deck
	label.deck(v-for="choice in choices" :key="choice.id" :class="{chosen: choice.id === deck.id}")
		input(
			type="radio"
			name="deck"
			:value="choice.id"
			:checked="choice.id === deck.id"
			@change="choose(choice.id)"
			)
		CardImage(:card="choice.card" sizes="6rem")
		span.name.font.thicc {{ choice.name }}
		span.author.font with {{ choice.author }}'s words
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { Card } from '../schema';
import { chooseDeck, deck, decks, getCard, wordsFor } from '../composables/cards';
import { matchDeck } from '../store/theme';
import CardImage from './CardImage.vue';

export default defineComponent({
	name: 'DeckPicker',
	components: { CardImage },
	setup() {
		const choices = decks.map(deck => ({
			id: deck.id,
			name: deck.name,
			author: wordsFor(deck).name,
			card: getCard('strength', deck.id) as Card,
		}));

		/** a deck comes with its theme, which can be changed after */
		function choose(id: string) {
			chooseDeck(id);
			matchDeck();
		}

		return { choose, choices, deck };
	},
});
</script>

<style lang="postcss" scoped>
.decks {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 0.5rem;
	margin: 0;
	padding: 0;
	border: 0;
}

legend {
	width: 100%;
	text-align: left;
	margin-bottom: 0.75rem;
	padding: 0;
}

.deck {
	display: block;
	position: relative;
	margin: 0;
	padding: 0.5rem 0.25rem;
	border: 2px solid transparent;
	border-radius: var(--bevel);
	text-align: center;
	cursor: pointer;

	&.chosen {
		border-color: var(--flair);
	}

	&:focus-within {
		outline: 2px solid var(--link);
		outline-offset: 2px;
	}
}

input {
	position: absolute;
	opacity: 0;
}

.card-image {
	width: 100%;
	max-width: 6rem !important;
	margin: 0 auto 0.5rem;
}

.name,
.author {
	display: block;
	font-size: 0.875rem;
	line-height: 1.25;
}

.author {
	font-size: 0.75rem;
}
</style>
