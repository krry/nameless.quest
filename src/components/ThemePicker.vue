<template lang="pug">
.theme-picker(
	ref="row"
	role="group"
	:aria-label="label"
	:class="{dragging, plain}"
	@pointerdown="grab"
	@pointermove="drag"
	@pointerup="drop"
	@pointercancel="release"
	@keydown.left.prevent="go(place - 1)"
	@keydown.right.prevent="go(place + 1)"
	)
	button.theme(
		v-for="item in items"
		:key="item.place"
		type="button"
		:data-theme="item.title"
		:data-away="item.away"
		:aria-label="describe(item)"
		:aria-hidden="Math.abs(item.away) > 1 ? 'true' : undefined"
		:tabindex="Math.abs(item.away) > 1 ? -1 : 0"
		:style="{'--away': item.away + moved / step}"
		@click="tap(item)"
		) {{ item.name }}
	.frame(aria-hidden="true")
	span.said(aria-live="polite") {{ items[2].name }}
</template>

<script lang="ts">
import { computed, defineComponent, PropType, ref, watch } from 'vue';
import { Theme } from '../constants';
import { atPlace, nearestPlace, settle } from '../composables/carousel';

interface Item {
	place: number;
	title: string;
	name: string;
	away: number; // places from the middle, to the right if positive
}

export default defineComponent({
	name: 'ThemePicker',
	props: {
		label: { type: String, required: true },
		themes: { type: Array as PropType<Theme[]>, required: true },
		chosen: { type: String, required: true },
		plain: Boolean, // no emoji, where the names are long enough without
	},
	emits: ['choose'],
	setup(props, { emit }) {
		const titles = props.themes.map(({ title }) => title);
		const row = ref<HTMLElement>();
		const place = ref(Math.max(titles.indexOf(props.chosen), 0));

		// two to each side, so that the next one along is there to slide in
		const items = computed<Item[]>(() =>
			[-2, -1, 0, 1, 2].map(away => ({
				away,
				place: place.value + away,
				title: props.themes[atPlace(place.value + away, titles.length)].title,
				name: props.themes[atPlace(place.value + away, titles.length)].name,
			}))
		);

		function go(to: number) {
			place.value = to;
			emit('choose', titles[atPlace(to, titles.length)]);
		}

		// it can be changed from elsewhere as well
		watch(
			() => props.chosen,
			theme => {
				place.value = nearestPlace(place.value, titles.indexOf(theme), titles.length);
			}
		);

		const dragging = ref(false);
		const moved = ref(0);
		const step = ref(1); // how far apart they are, in pixels
		let start: { x: number; at: number; id: number } | undefined;
		let wasDragged = false;

		function grab(event: PointerEvent) {
			wasDragged = false;
			if (event.button || !row.value) return;
			step.value = (row.value.querySelector('.frame') as HTMLElement).offsetWidth || 1;
			start = { x: event.clientX, at: event.timeStamp, id: event.pointerId };
		}

		function drag(event: PointerEvent) {
			if (!start || event.pointerId !== start.id) return;
			const x = event.clientX - start.x;
			if (!dragging.value) {
				if (Math.abs(x) < 6) return; // still a tap
				dragging.value = true;
				wasDragged = true;
				row.value?.setPointerCapture(start.id);
			}
			moved.value = Math.max(-step.value, Math.min(step.value, x));
		}

		function drop(event: PointerEvent) {
			if (!start || event.pointerId !== start.id) return;
			const by = dragging.value
				? settle(event.clientX - start.x, step.value, event.timeStamp - start.at)
				: 0;
			release();
			if (by) go(place.value + by);
		}

		function release() {
			start = undefined;
			dragging.value = false;
			moved.value = 0;
		}

		/** a neighbour comes to the middle, and the one in the middle makes way for the next */
		function tap({ place: to, away }: Item) {
			if (wasDragged) return;
			go(away ? to : to + 1);
		}

		function describe({ name, away }: Item) {
			if (!away) return `${name}, in use. Go to the next theme`;
			return `${away < 0 ? 'Previous' : 'Next'} theme: ${name}`;
		}

		return {
			drag,
			dragging,
			drop,
			go,
			grab,
			items,
			describe,
			moved,
			place,
			release,
			row,
			step,
			tap,
		};
	},
});
</script>

<style lang="postcss" scoped>
.theme-picker {
	--width: min(11rem, 48%);

	position: relative;
	width: 100%;
	height: 4.5rem;
	overflow: hidden;
	touch-action: pan-y; /* sideways is ours, and the page still scrolls */
	user-select: none;
	cursor: grab;

	/* they fade out towards the edges */
	-webkit-mask: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);
	mask: linear-gradient(to right, transparent, #000 12%, #000 88%, transparent);

	&.dragging {
		cursor: grabbing;
	}
}

.theme,
.frame {
	position: absolute;
	top: 0.5rem;
	left: calc(50% - var(--width) / 2);
	box-sizing: border-box;
	width: var(--width);
	height: 3.5rem;
	border-radius: var(--bevel);
}

/* each wears its own colours */
.theme {
	--distance: max(var(--away), calc(var(--away) * -1));

	margin: 0;
	padding: 0;
	appearance: none;
	border: 2px solid var(--flair);
	background: var(--ground);
	color: var(--link);
	font-family: var(--heading);
	font-size: clamp(0.875rem, 4vw, 1.25rem);
	white-space: nowrap;
	cursor: inherit;
	opacity: clamp(0, calc(1 - var(--distance) * 0.4), 1);
	transform: translateX(calc(var(--away) * 100%)) scale(calc(1 - var(--distance) * 0.15));
	transition: transform 0.35s var(--ease-out-cubic), opacity 0.35s var(--ease-out-cubic);

	&::after {
		content: var(--theme-icons);
		margin-left: 0.5ch;
	}

	&:hover {
		color: var(--flair);
	}

	&:focus {
		outline: none;
	}

	&:focus-visible {
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
}

.plain .theme::after {
	content: none;
}

.dragging .theme {
	transition: none;
}

.theme[data-away='2'],
.theme[data-away='-2'] {
	pointer-events: none;
}

/* stays put while they slide through it */
.frame {
	border: 2px solid var(--flair);
	pointer-events: none;
}

.said {
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip-path: inset(50%);
}

@media (prefers-reduced-motion: reduce) {
	.theme {
		transition: none;
	}
}
</style>
