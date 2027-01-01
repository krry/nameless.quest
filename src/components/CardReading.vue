<template lang="pug">
.card-reading
	p.message.text.lg.alcenter(v-if="card.message") {{ card.message }}
	p.message.text.lg.alcenter(v-if="card.keywords.length") {{ card.keywords.join(', ') }}
	section(v-for="side in sides" :key="side.name")
		h2.font.lg(v-if="sides.length > 1") {{ side.name }}
		p.text.md(v-if="side.lines.length === 1") {{ side.lines[0] }}
		ul.text.md(v-else)
			li(v-for="line in side.lines" :key="line") {{ line }}
	//- these predict rather than reflect, so nobody meets them without asking
	details.fortune(v-if="card.fortune.length" :key="card.id")
		summary.font.lg Fortune says…
		ul.text.md
			li(v-for="line in card.fortune" :key="line") {{ line }}
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue';
import { Card } from '../schema';

export default defineComponent({
	name: 'CardReading',
	props: {
		card: {
			type: Object as PropType<Card>,
			required: true,
		},
		reversed: Boolean,
	},
	setup(props) {
		// both sides are always there to read, a reversed card just leads with its second
		const sides = computed(() => {
			const both = [
				{ name: props.card.sides[0], lines: props.card.light },
				{ name: props.card.sides[1], lines: props.card.shadow },
			].filter(side => side.lines.length);
			return props.reversed ? both.reverse() : both;
		});
		return { sides };
	},
});
</script>

<style lang="postcss" scoped>
.card-reading {
	width: 100%;
}

section {
	background: var(--paper);
	box-shadow: 0 0 0.75rem rgb(0 0 0 / 35%);
}

.page p.message {
	margin: 1em 0 0;
}

.fortune summary {
	cursor: pointer;
	text-align: center;
}

/* even where what's around it is centred */
.fortune ul {
	text-align: left;
}
</style>
