<template lang="pug">
//- six slots, drawn from line 6 at the top to line 1 at the bottom
ol.line-stack(aria-live="polite" :class="{complete: toss.length === 6}")
	li.slot(
		v-for="position in [6, 5, 4, 3, 2, 1]"
		:key="position"
		:class="{empty: !toss[position - 1]}"
		)
		transition(name="land")
			.tossed(v-if="toss[position - 1]")
				span.glyph
					IconBase(aria-hidden="true")
						component(:is="lineIconByNumber(toss[position - 1])")
				span.num {{ toss[position - 1] }}
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import IconBase from '../icons/IconBase.vue';
import IconSix from '../icons/IconSix.vue';
import IconSeven from '../icons/IconSeven.vue';
import IconEight from '../icons/IconEight.vue';
import IconNine from '../icons/IconNine.vue';
import { lineIconByNumber } from '../utils';

export default defineComponent({
	name: 'LineStack',
	components: {
		IconBase,
		IconSix,
		IconSeven,
		IconEight,
		IconNine,
	},
	props: {
		/** in the order cast, so the first char is the bottom line */
		toss: {
			type: String,
			default: '',
		},
	},
	setup() {
		return { lineIconByNumber };
	},
});
</script>

<style lang="postcss" scoped>
.line-stack {
	/* shrinks on short screens so the stack and its buttons fit together */
	--row: clamp(1.75rem, 6vh, 2.75rem);
	--glyph: calc(var(--row) * 2.75);
	list-style: none;
	width: max-content;
	margin: 1rem auto;
	padding: 0;
}

.slot {
	position: relative;
	height: var(--row);
	width: calc(var(--glyph) + 2.5rem);
	margin: 0;
	padding: 0;
}

/* an empty slot holds a faint place for its line */
.slot.empty::before {
	content: '';
	position: absolute;
	top: 50%;
	left: 0;
	width: var(--glyph);
	border-top: 1px dotted var(--glow);
}

.tossed {
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: space-between;
	transition: color var(--beat);
}

.complete .tossed {
	color: var(--good);
}

.glyph {
	position: relative;
	width: var(--glyph);
	height: 100%;
}

/* the line icons are drawn upright, so lay them on their sides */
.glyph svg {
	position: absolute;
	top: 50%;
	left: 50%;
	height: var(--glyph);
	width: var(--row);
	transform: translate(-50%, -50%) rotate(90deg);
}

.num {
	font-size: 1.5rem;
	line-height: 1;
}

.land-enter-active,
.land-leave-active {
	transition: transform var(--beat) var(--ease-out-circ), opacity var(--beat);
}

.land-enter-from {
	opacity: 0;
	transform: translateY(-2rem);
}

.land-leave-to {
	opacity: 0;
}
</style>
