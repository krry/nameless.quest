<template lang="pug">
Page.font.center#card
	nav.flex.btw.whole(aria-label="Other cards")
		router-link.btn.naked.skinny(:to="to(prev)" :aria-label="'Previous: ' + prev.title") ⇜
		router-link.btn.naked.skinny(:to="{ name: 'cards' }") All cards
		router-link.btn.naked.skinny(:to="to(next)" :aria-label="'Next: ' + next.title") ⇝
	CardImage(:key="card.id" :card="card")
	h1.font.xxl.name {{ card.title }}
	p.printed.font.md.alcenter(v-if="printed") {{ printed }}
	p.message.text.lg.alcenter(v-if="card.message") {{ card.message }}
	p.message.text.lg.alcenter(v-if="card.keywords.length") {{ card.keywords.join(', ') }}
	section(v-for="side in sides" :key="side.name")
		h2.font.lg {{ side.name }}
		p.text.md(v-if="side.lines.length === 1") {{ side.lines[0] }}
		ul.text.md(v-else)
			li(v-for="line in side.lines" :key="line") {{ line }}
	//- these predict rather than reflect, so nobody meets them without asking
	details.fortune(v-if="card.fortune.length" :key="card.id")
		summary.font.lg Fortune says…
		ul.text.md
			li(v-for="line in card.fortune" :key="line") {{ line }}
	p.text.md.alcenter(v-if="!card.shadow.length") Upside down, it says much the same.
	CardCredit
</template>

<script lang="ts">
import { computed, defineComponent, onMounted, onUnmounted } from 'vue';
import { RouteLocationRaw, useRouter } from 'vue-router';
import { Card } from '../schema';
import { getCard, getNeighbours } from '../composables/cards';
import CardCredit from '../components/CardCredit.vue';
import CardImage from '../components/CardImage.vue';
import Page from '../components/Page.vue';

export default defineComponent({
	name: 'CardPage',
	components: { CardCredit, CardImage, Page },
	props: {
		id: {
			type: String,
			required: true,
		},
	},
	setup(props) {
		const router = useRouter();
		// the route's guard has already turned unknown cards away
		const card = computed(() => getCard(props.id) as Card);
		const prev = computed(() => getNeighbours(props.id).prev);
		const next = computed(() => getNeighbours(props.id).next);
		const sides = computed(() =>
			[
				{ name: 'Light', lines: card.value.light },
				{ name: 'Shadow', lines: card.value.shadow },
			].filter(side => side.lines.length)
		);
		// what the card itself says, in its own numerals and spelling
		const printed = computed(() =>
			[card.value.number, card.value.printed].filter(Boolean).join(' · ')
		);

		const to = ({ id }: Card): RouteLocationRaw => ({ name: 'card', params: { id } });

		function onArrow(e: KeyboardEvent) {
			if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			if (e.key === 'ArrowLeft') router.push(to(prev.value));
			if (e.key === 'ArrowRight') router.push(to(next.value));
		}

		onMounted(() => window.addEventListener('keydown', onArrow));
		onUnmounted(() => window.removeEventListener('keydown', onArrow));

		return { card, prev, next, printed, sides, to };
	},
});
</script>

<style lang="postcss" scoped>
nav {
	margin-bottom: 1rem;
}

.page h1.name {
	margin: 1rem 0 0;
}

.page p.printed {
	margin: 0.25em 0 0;
}

.page p.message {
	margin: 1em 0 0;
}

section,
.fortune {
	width: 100%;
}

.fortune summary {
	cursor: pointer;
	text-align: center;
}
</style>
