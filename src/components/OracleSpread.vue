<template lang="pug">
#oracle_spread.response
	.whole.flex.string(v-if="done")
		button.btn.naked(type="button" @click="$emit('clear')") ♽ New Draw
	blockquote.mrg.mrg1.b
		h2 {{ query.trim() }}
	p.font.sm.alcenter {{ done ? 'The cards say…' : 'Turn the cards when you are ready' }}
	ol.spread(:class="{tall}" :style="{gridTemplateColumns: `repeat(${columns}, 1fr)`, maxWidth: `${columns * widest}rem`}")
		li(
			v-for="(place, index) in places"
			:key="index"
			:class="{crossing: place.crossing}"
			:style="{gridColumn: place.column, gridRow: place.row}"
			)
			h3.position.font.md {{ place.position }}
			button.turner(
				type="button"
				:aria-label="isTurned(index) ? `Read ${place.title}` : `Turn over: ${place.position}`"
				:aria-expanded="isTurned(index) ? reading === index : undefined"
				:class="{reading: reading === index}"
				@click="tap(index)"
				)
				transition(name="turn" mode="out-in")
					span.side(v-if="isTurned(index)" key="front")
						CardImage(:card="place.card" :reversed="place.reversed" :sizes="sizes")
					span.side(v-else key="back")
						CardImage(:card="place.card" facedown :sizes="sizes")
			p.name.font(aria-live="polite")
				template(v-if="isTurned(index)") {{ place.title }}
	p.font.sm.alcenter(v-if="done && !read") Tap a card for its words
	section.words(v-if="read" ref="words" :key="reading")
		h2.font.xl {{ read.title }}
		p.font.md.alcenter(v-if="places.length > 1")
			| {{ read.position }}
			small.meaning(v-if="read.meaning") {{ read.meaning }}
		CardReading(:card="read.card" :reversed="read.reversed")
		router-link.btn.naked(:to="linkToCard(read.card)") See the card's own page
		.flex.string(v-if="places.length > 1")
			button.btn.naked(type="button" @click="putDown") ↑ The spread
			button.btn.naked(v-if="next" type="button" @click="tap(reading + 1)") {{ next.position }} ⇝
	.whole.flex.string(v-if="done")
		button.btn.naked(type="button" @click="$emit('clear')") ♽ New Draw
		router-link.btn.naked(:to="{ name: 'journal' }" title="Saved in your Journal") ✓ Journaled
	CardCredit(:deck="places[0].card.deck")
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onMounted, ref } from 'vue';
import VueScrollTo from 'vue-scrollto';
import { Card } from '../schema';
import { getCard, getPicture, linkToCard, titleCard } from '../composables/cards';
import { getSpread } from '../composables/spreads';
import { cache, cached } from '../store/cache';
import { parseDraw } from '../store/reading';
import { addRoll } from '../store/rolls';
import CardCredit from './CardCredit.vue';
import CardImage from './CardImage.vue';
import CardReading from './CardReading.vue';

export default defineComponent({
	name: 'OracleSpread',
	components: { CardCredit, CardImage, CardReading },
	emits: ['clear'],
	setup() {
		const draw = parseDraw(cached.draw);
		const spread = getSpread(cached.spread);
		const places = draw.map((drawn, index) => ({
			...drawn,
			card: getCard(drawn.card, cached.deck) as Card,
			title: titleCard(drawn, cached.deck),
			column: spread?.places[index]?.column ?? index + 1,
			row: spread?.places[index]?.row ?? 1,
			crossing: spread?.places[index]?.crossing,
			meaning: spread?.places[index]?.meaning,
			position: spread?.places[index]?.name ?? `Card ${index + 1}`,
		}));
		const columns = Math.max(...places.map(({ column }) => column));
		// taller spreads keep to smaller cards, to be seen whole
		const tall = places.some(({ row }) => row > 1);
		const widest = tall ? 8 : 12;
		const sizes = `min(${widest}rem, ${Math.ceil(80 / columns)}vw)`;

		// kept here as well, so that clearing the cache doesn't turn the cards back as they fade out
		const { query } = cached;
		const done = ref(cached.step === 'response');
		const turned = ref(cached.turned.split(',').filter(Boolean).map(Number));
		const isTurned = (index: number) => done.value || turned.value.includes(index);

		// the place in the spread whose words are showing
		const reading = ref<number>();
		const read = computed(() => (reading.value === undefined ? undefined : places[reading.value]));
		const next = computed(() => done.value && places[(reading.value ?? NaN) + 1]);
		const words = ref<HTMLElement>();

		function putDown() {
			reading.value = undefined;
			nextTick(() => VueScrollTo.scrollTo('#oracle_spread .spread', 500, { offset: -16 }));
		}

		function tap(index: number) {
			if (!isTurned(index)) return turn(index);
			reading.value = reading.value === index ? undefined : index;
			nextTick(() => words.value && VueScrollTo.scrollTo(words.value, 500, { offset: -16 }));
		}

		function turn(index: number) {
			turned.value.push(index);
			cache('turned', turned.value.join());
			if (!places.every((_, i) => isTurned(i))) return;
			// saved as the last card turns, so starting over loses nothing
			addRoll({
				moment: cached.moment,
				query: cached.query,
				toss: '',
				oracle: 'tarot',
				spread: cached.spread,
				deck: cached.deck,
				draw,
			});
			done.value = true;
			cache('step', 'response');
		}

		onMounted(() => {
			if (done.value) return;
			VueScrollTo.scrollTo('#oracle_spread', 500);
			// so that no card turns over to a blank
			places.forEach(({ card }) => {
				const image = new Image();
				image.sizes = sizes;
				image.srcset = getPicture(card.image, card.deck.sizes).srcset;
			});
		});

		return {
			columns,
			done,
			isTurned,
			linkToCard,
			next,
			places,
			putDown,
			query,
			read,
			reading,
			sizes,
			tall,
			tap,
			widest,
			words,
		};
	},
});
</script>

<style lang="postcss" scoped>
.response {
	width: 100%;
}

blockquote h2 {
	margin-bottom: 0;
}

.spread {
	display: grid;
	gap: 0.5rem;
	margin: 1rem auto;
	padding: 0 0.5rem;
	list-style: none;

	@media (min-width: 36rem) {
		gap: 1.5rem;
	}
}

li {
	min-width: 0;
	margin: 0;
	padding: 0;
	text-align: center;
}

.position {
	margin: 0 0 0.25rem;
}

.turner {
	display: block;
	width: 100%;
	padding: 0;
	border: 0;
	border-radius: 0.5rem;
	background: none;
	cursor: pointer;
	perspective: 40rem;

	&:focus-visible,
	&.reading {
		outline: 2px solid var(--flair);
		outline-offset: 2px;
	}
}

/* laid across the card beneath, with its labels left to screen readers and the words below */
.crossing {
	z-index: 1;
	align-self: center;
	pointer-events: none; /* so the card beneath can still be tapped */

	.turner {
		pointer-events: auto;
		transform: rotate(90deg) scale(0.9);
	}

	.position,
	.name {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
}

.whole .btn {
	white-space: nowrap;
}

.side {
	display: block;
}

.turn-enter-active,
.turn-leave-active {
	transition: transform 0.3s linear;
}

.turn-leave-to {
	transform: rotateY(90deg);
}

.turn-enter-from {
	transform: rotateY(-90deg);
}

@media (prefers-reduced-motion: reduce) {
	.turn-enter-active,
	.turn-leave-active {
		transition: none;
	}
}

.page p.name {
	min-height: 2.5em;
	margin: 0.5rem 0;
	font-size: 0.8rem;
	line-height: 1.25;
	text-align: center;

	@media (min-width: 36rem) {
		font-size: 1rem;
	}
}

/* labels take the same room whatever their length, so that cards in a row line up */
.tall {
	.position {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		min-height: 3.6em;
		font-size: 0.8rem;
		line-height: 1.2;
	}

	.name {
		font-size: 0.65rem;
	}

	@media (min-width: 36rem) {
		.position {
			min-height: 2.4em;
			font-size: 1.125rem;
		}

		.name {
			font-size: 0.875rem;
		}
	}
}

.words {
	text-align: center;
}

.meaning {
	display: block;
}
</style>
