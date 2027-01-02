<template lang="pug">
#oracle_spread.response
	h2.question {{ query.trim() }}
	.actions
		template(v-if="done")
			button.btn.naked(type="button" @click="$emit('clear')") ♽ New Draw
			router-link.btn.naked(:to="{ name: 'history' }" title="Saved in your Journal") ✓ Journaled
	p.hint.font.sm.alcenter(v-if="!isWide") {{ hint }}
	.reading(:class="{alongside: isWide, large: rows > 1}" :style="measures")
		.board(ref="board")
			.table(ref="table" @touchstart="pinch" @touchmove="pinch" @touchend="pinched = 0")
				//- every card in its place
				ol.spread(v-if="!single" :class="{tall: rows > 1}")
					li(
						v-for="(place, index) in places"
						:key="index"
						:class="{crossing: place.crossing}"
						:style="{gridColumn: place.column, gridRow: place.row}"
						)
						h3.position {{ place.position }}
						button.turner(
							ref="turners"
							type="button"
							:aria-label="sides[index] ? `Read ${place.title}` : `Turn over: ${place.position}`"
							:class="{reading: isWide && reading === index}"
							@click="tap(index)"
							)
							transition(name="turn" mode="out-in")
								span.side(v-if="sides[index]" key="face")
									CardImage(:card="place.card" :reversed="place.reversed" :sizes="sizes")
								span.side(v-else key="back")
									CardImage(:card="place.card" facedown :sizes="sizes")
						p.name.font(v-if="rows === 1 && places.length > 1" aria-live="polite")
							template(v-if="sides[index]") {{ place.title }}
				//- or one at a time, on whichever side it was left
				ol.singles(v-else ref="singles" @scroll.passive="follow")
					li(v-for="(place, index) in places" :key="index")
						h3.position(v-if="places.length > 1") {{ place.position }}
						transition(name="turn" mode="out-in")
							.single(v-if="sides[index] === 2" key="words" @click="putBack($event, index)")
								CardTelling(:place="place" tabindex="0")
									br
									button.btn.naked(type="button") ↺ Turn it back
							button.turner.single(
								v-else
								:key="sides[index] ? 'face' : 'back'"
								type="button"
								:aria-label="sides[index] ? `${place.title}: read its words` : `Turn over: ${place.position}`"
								@click="tap(index)"
								)
								CardImage(:card="place.card" :reversed="place.reversed" :facedown="!sides[index]" :sizes="sizes")
			nav.flex.string.mid(v-if="!isWide && places.length > 1" aria-label="Cards")
				template(v-if="single")
					button.btn.naked.skinny(type="button" aria-label="Previous card" :disabled="!reading" @click="go(reading - 1)") ⇜
					button.btn.naked.skinny(type="button" @click="showAll") All the cards
					button.btn.naked.skinny(type="button" aria-label="Next card" :disabled="reading === places.length - 1" @click="go(reading + 1)") ⇝
		//- the cards of a large spread are small, so the one being read is shown again at full size
		.closeup(v-if="isWide && rows > 1 && reading !== undefined" aria-hidden="true")
			CardImage(:key="reading" :card="places[reading].card" :reversed="places[reading].reversed" :sizes="closeup")
		CardTelling(
			v-if="isWide && reading !== undefined"
			:key="reading"
			:place="places[reading]"
			:position="places.length > 1 ? places[reading].position : ''"
			)
		p.font.sm.alcenter.waiting(v-else-if="isWide") {{ places.length > 1 ? 'Turn the cards when you are ready' : 'Turn the card when you are ready' }}
</template>

<script lang="ts">
import { computed, defineComponent, nextTick, onMounted, ref, watch } from 'vue';
import { useElementSize, useMediaQuery } from '@vueuse/core';
import VueScrollTo from 'vue-scrollto';
import { Card } from '../schema';
import { getCard, fetchPicture, titleCard } from '../composables/cards';
import { getSpread } from '../composables/spreads';
import { fitCards, measure } from '../composables/table';
import { cache, cached } from '../store/cache';
import { parseDraw, readingDeck } from '../store/reading';
import { addRoll } from '../store/rolls';
import CardImage from './CardImage.vue';
import CardTelling from './CardTelling.vue';

enum Side {
	Back,
	Face,
	Words,
}

export default defineComponent({
	name: 'OracleSpread',
	components: { CardImage, CardTelling },
	emits: ['clear'],
	setup() {
		const draw = parseDraw(cached.draw);
		const spread = getSpread(cached.spread);
		// stays as it was when the reading is cleared, so that the cards don't change as they fade out
		const deckId = ref(readingDeck());
		watch(readingDeck, id => (deckId.value = id || deckId.value));
		const places = computed(() =>
			draw.map((drawn, index) => ({
				...drawn,
				card: getCard(drawn.card, deckId.value) as Card,
				title: titleCard(drawn, deckId.value),
				column: spread?.places[index]?.column ?? index + 1,
				row: spread?.places[index]?.row ?? 1,
				crossing: spread?.places[index]?.crossing,
				meaning: spread?.places[index]?.meaning,
				position: spread?.places[index]?.name ?? `Card ${index + 1}`,
			}))
		);
		const columns = Math.max(...places.value.map(({ column }) => column));
		const rows = Math.max(...places.value.map(({ row }) => row));

		// kept here as well, so that clearing the cache doesn't turn the cards back as they fade out
		const { query } = cached;
		const done = ref(cached.step === 'response');
		const turned = cached.turned.split(',').filter(Boolean).map(Number);
		const sides = ref<Side[]>(
			places.value.map((_, index) => (done.value || turned.includes(index) ? Side.Face : Side.Back))
		);

		// a wide screen has room for the words beside the cards. On a narrow one they are on the
		// card, which is then shown by itself
		const isWide = useMediaQuery('(min-width: 64rem)');
		const reading = ref<number | undefined>(done.value ? 0 : undefined);
		const isSingle = ref(false);
		const single = computed(() => !isWide.value && (isSingle.value || places.value.length === 1));

		const table = ref<HTMLElement>();
		const singles = ref<HTMLElement>();
		const turners = ref<HTMLElement[]>([]);
		const board = ref<HTMLElement>();
		const { width, height: tall } = useElementSize(table);
		const { height: room } = useElementSize(board);
		const height = computed(() => (isWide.value ? room.value : tall.value));
		const measures = computed(() => {
			const [w, h] = places.value[0].card.deck.sizes[0];
			const layout = single.value
				? { columns: 1, rows: 1, ratio: h / w }
				: { columns, rows, ratio: h / w };
			const card = fitCards(width.value - 8, height.value - 8, layout);
			const size = measure(card, layout);
			return {
				visibility: width.value ? undefined : ('hidden' as const), // until it has been measured
				'--card': `${card}px`,
				'--card-height': `${card * layout.ratio}px`,
				'--column': `${size.column}px`,
				'--columns': columns,
				'--gap': `${size.gap}px`,
				'--ratio': h / w,
				'--label': `${size.label}px`,
				'--name': `${size.name}px`,
			};
		});
		const sizes = computed(() => measures.value['--card']);

		const closeup = '24rem';

		const hint = computed(() => {
			if (!done.value) return 'Turn the cards when you are ready';
			if (!single.value) return 'Tap a card to see it up close';
			return sides.value[reading.value ?? 0] === Side.Face ? 'Tap the card for its words' : '';
		});

		function tap(index: number) {
			if (sides.value[index] === Side.Back) {
				turn(index);
				if (isWide.value) reading.value = index;
			} else if (isWide.value) reading.value = index;
			else if (single.value) sides.value[index] = Side.Words;
			else showOne(index);
		}

		function turn(index: number) {
			sides.value[index] = Side.Face;
			cache('turned', places.value.flatMap((_, i) => (sides.value[i] ? [i] : [])).join());
			if (sides.value.includes(Side.Back)) return;
			// saved as the last card turns, so starting over loses nothing
			addRoll({
				moment: cached.moment,
				query: cached.query,
				toss: '',
				oracle: 'tarot',
				spread: cached.spread,
				deck: cached.deck, // the one it was drawn from, whichever is showing
				draw,
			});
			done.value = true;
			cache('step', 'response');
		}

		/** anywhere on the words will do, but for what has a job of its own */
		function putBack({ target }: MouseEvent, index: number) {
			if ((target as HTMLElement).closest('a, summary')) return;
			if (window.getSelection()?.toString()) return;
			sides.value[index] = Side.Face;
		}

		async function showOne(index: number) {
			reading.value = index;
			isSingle.value = true;
			await nextTick();
			go(index, 'auto');
		}

		async function showAll() {
			isSingle.value = false;
			await nextTick();
			turners.value[reading.value ?? 0]?.focus({ preventScroll: true });
		}

		function go(index: number, behavior: 'auto' | 'smooth' = 'smooth') {
			const list = singles.value;
			list?.scrollTo({ left: index * list.clientWidth, behavior });
		}

		/** keeps up with swiping */
		function follow() {
			const list = singles.value;
			if (list?.clientWidth) reading.value = Math.round(list.scrollLeft / list.clientWidth);
		}

		// pinching in on a card goes back to all of them, and spreading two fingers on one opens it
		const pinched = ref(0); // how far apart the fingers began

		function pinch(event: TouchEvent) {
			if (event.touches.length !== 2 || isWide.value || places.value.length === 1) return;
			if (event.cancelable) event.preventDefault();
			const [a, b] = Array.from(event.touches);
			const apart = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
			if (event.type === 'touchstart') {
				pinched.value = apart;
				return;
			}
			if (!pinched.value) return; // it has done its work
			const change = apart / pinched.value;
			if (single.value && change < 0.8) {
				pinched.value = 0;
				showAll();
			} else if (!single.value && change > 1.25) {
				pinched.value = 0;
				showOne(nearest((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2));
			}
		}

		function nearest(x: number, y: number): number {
			const far = turners.value.map(card => {
				const { left, top, width, height } = card.getBoundingClientRect();
				return Math.hypot(left + width / 2 - x, top + height / 2 - y);
			});
			return far.indexOf(Math.min(...far));
		}

		// turning a phone on its side shouldn't lose the card
		watch(width, async () => {
			const index = reading.value ?? 0;
			await nextTick();
			go(index, 'auto');
		});

		onMounted(() => {
			if (done.value) return;
			VueScrollTo.scrollTo('#oracle_spread', 500);
		});

		// so that no card turns over, opens or is swiped to as a blank
		const pictures: HTMLImageElement[] = [];

		const fetchPictures = (size: string) =>
			Promise.all(
				places.value.map(({ card }) => {
					const { image, ready } = fetchPicture(card, size);
					pictures.push(image);
					return ready;
				})
			);

		async function fetchAll() {
			pictures.length = 0;
			await fetchPictures(sizes.value); // what's on the table comes first
			if (isWide.value) {
				if (rows > 1) fetchPictures(closeup);
			} else if (!single.value) {
				const [w, h] = places.value[0].card.deck.sizes[0];
				const layout = { columns: 1, rows: 1, ratio: h / w };
				fetchPictures(`${fitCards(width.value - 8, height.value - 8, layout)}px`);
			}
		}

		// which files are wanted isn't known until the table has been measured
		const stopWaiting = watch([width, height], () => {
			if (width.value <= 0 || height.value <= 0) return;
			stopWaiting();
			fetchAll();
		});
		watch(deckId, fetchAll);

		return {
			board,
			closeup,
			done,
			follow,
			go,
			hint,
			isWide,
			measures,
			pinch,
			pinched,
			places,
			putBack,
			query,
			reading,
			rows,
			showAll,
			sides,
			single,
			singles,
			sizes,
			table,
			tap,
			turners,
		};
	},
});
</script>

<style lang="postcss" scoped>
.response {
	width: 100%;
}

h2.question {
	margin: 0.5rem auto;
	padding: 0 1rem;
	text-align: center;
}

/* as tall when it's empty, so that nothing moves */
.page p.hint {
	min-height: 1.5em;
	margin: 0.5rem 0;
}

/* always the same height, so that nothing below it moves */
.table {
	display: flex;
	height: 72vh;
	min-height: 20rem;
	max-height: 50rem;
	touch-action: pan-x pan-y; /* pinching is ours */
}

.alongside {
	--room: clamp(20rem, 72vh, 50rem);

	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(18rem, 24rem);
	gap: 2rem;
	align-items: start;
	margin-top: 1rem;

	.board {
		height: var(--room);
	}

	.table {
		height: auto;
		min-height: 0;
		max-height: none;
		touch-action: auto;
	}

	.spread {
		margin: 0;
	}

	/* level with the cards, whose labels are above them */
	.telling,
	.waiting {
		height: calc(var(--room) - var(--label));
		margin: var(--label) 0 0;
		padding: 1.5rem;
	}

	&.large {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(18rem, 24rem);

		/* where it's tight, the spread needs the room most */
		@media (max-width: 80rem) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr) 18rem;
			gap: 1.5rem;
		}

		.waiting {
			grid-column: 2 / -1;
		}
	}

	.closeup {
		width: min(100%, calc((var(--room) - var(--label)) / var(--ratio)));
		margin: var(--label) auto 0;
	}

	.waiting {
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		border: 2px dashed var(--pencil);
		border-radius: 0.5rem;
	}
}

ol {
	margin: 0;
	padding: 0;
	list-style: none;
}

li {
	margin: 0;
	padding: 0;
	text-align: center;
}

.spread {
	display: grid;
	grid-template-columns: repeat(var(--columns), var(--column));
	gap: var(--gap);
	justify-content: center;
	width: 100%;
	margin: auto 0;
}

.singles {
	display: flex;
	width: 100%;
	overflow-x: auto;
	overflow-y: hidden;
	scroll-snap-type: x mandatory;
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}

	li {
		display: flex;
		flex: 0 0 100%;
		flex-flow: column;
		align-items: center;
		justify-content: center;
		scroll-snap-align: center;
		scroll-snap-stop: always;
	}
}

.page h3.position {
	display: flex;
	align-items: flex-end;
	justify-content: center;
	height: var(--label);
	margin: 0;
	padding-bottom: 0.25rem;
	box-sizing: border-box;
	font-size: calc(var(--label) / 2.6);
	line-height: 1.1;
}

.turner {
	display: block;
	width: var(--card);
	height: var(--card-height);
	margin: 0 auto;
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

.single {
	width: var(--card);
	height: var(--card-height);

	.telling {
		width: 100%;
		height: 100%;
		cursor: pointer;
	}
}

.page p.name {
	height: var(--name);
	margin: 0;
	padding-top: 0.25rem;
	box-sizing: border-box;
	font-size: calc(var(--label) / 2.6);
	line-height: 1.2;
	text-align: center;
}

/* laid across the card beneath, its label left to screen readers and the words */
.crossing {
	z-index: 1;
	pointer-events: none; /* so the card beneath can still be tapped */

	.turner {
		pointer-events: auto;
		transform: rotate(90deg) scale(0.9);
	}

	/* kept in place, so that both cards begin at the same height */
	.position {
		opacity: 0;
	}
}

nav {
	min-height: 3.5rem;
}

nav .btn:disabled {
	opacity: 0.3;
}

/* there from the start, so that nothing moves when the last card turns */
.actions {
	display: flex;
	gap: 0.5rem;
	align-items: center;
	justify-content: center;
	min-height: 3rem;

	.btn {
		flex: none;
		margin: 0;
		white-space: nowrap;
	}
}

.side {
	display: block;
}

.turn-enter-active,
.turn-leave-active {
	transition: transform 0.25s linear;
}

.turn-leave-to {
	transform: perspective(40rem) rotateY(90deg);
}

.turn-enter-from {
	transform: perspective(40rem) rotateY(-90deg);
}

@media (prefers-reduced-motion: reduce) {
	.turn-enter-active,
	.turn-leave-active {
		transition: none;
	}
}
</style>
