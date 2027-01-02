<template lang="pug">
main.desk.flex.string(
  :style="{'--photo': backdrop || null}"
  )
  .page.rel.flex.mid.col(
		ref="sheet"
		:class="{carded: theme}"
	)
    slot
</template>

<script lang="ts">
import { useResizeObserver } from '@vueuse/core';
import { defineComponent, ref, watchEffect, onMounted, onBeforeUnmount } from 'vue';
import { activeTheme, cardTheme, deckOut, deckTheme } from '../store/theme';
import { hangPhoto } from '../utils/bkgds';
import * as curtain from '../utils/curtain';

export default defineComponent({
	name: 'PageLayout',
	props: {
		// the deck whose cards are on the page, if any
		theme: {
			type: String,
			default: '',
		},
	},
	setup(props) {
		const backdrop = ref('');

		watchEffect(() => {
			backdrop.value = props.theme ? '' : hangPhoto(activeTheme.value);
		});

		watchEffect(() => {
			deckOut.value = props.theme;
			deckTheme.value = props.theme && cardTheme(props.theme);
		});
		// before the next page is made, which may bring its own
		onBeforeUnmount(() => (deckOut.value = deckTheme.value = ''));

		onMounted(() => curtain.close());

		// body as well, since a wider window can move the page without resizing it
		const sheet = ref<HTMLElement>();
		const follow = () => (curtain.edge.value = sheet.value?.getBoundingClientRect().left);
		useResizeObserver(sheet, follow);
		useResizeObserver(ref(document.body), follow);
		onBeforeUnmount(() => (curtain.edge.value = undefined));

		return {
			sheet,
			backdrop,
		};
	},
});
</script>

<style lang="postcss">
main {
	position: relative;
	z-index: 10;
	background-color: var(--paper);
	font-size: var(--font-clamp);
	pointer-events: auto;
	box-shadow: 0 0 0.5rem var(--glow);
	flex: 1 0 auto;

	/* the backdrop has a layer of its own, which stays put while the page moves over it. A fixed
	   background would be painted again at every step, and resized as a phone's address bar
	   comes and goes, so this is as tall as the window ever gets */
	&::before {
		content: '';
		position: fixed;
		top: 0;
		left: 0;
		z-index: -1;
		width: 100%;
		height: 100vh;
		pointer-events: none;
		background: var(--photo, none) right center / cover no-repeat;
		will-change: transform;
	}
}

.desk {
	width: 100%;
	--matting: 0.5rem;
	padding-left: var(--matting);
	padding-right: var(--matting);

	@media (min-width: 27rem) {
		--matting: 1rem;
	}

	@media (min-width: 36rem) and (min-height: 36rem) {
		--matting: 2rem;
	}

	@media (min-width: 48rem) and (min-height: 48rem) {
		--matting: 3rem;
	}

	@media (min-width: 64rem) and (min-height: 48rem) {
		--matting: 4rem;
	}
}

.page {
	font-size: 125%;
	flex: 1 0 auto;
	overflow-x: hidden; /* stray decoration shouldn't make the page wobble sideways */
	overflow-y: auto;
	background-color: var(--silk);
	margin: 1rem;
	padding: 1rem;
	width: calc(100vw - 4em);
	max-width: 48rem;
	box-shadow: var(--inglow);
	border-radius: var(--bevels);

	@media (min-height: 36rem) {
		padding-top: 2rem;
		padding-bottom: 2rem;
		margin-top: 2rem;
		margin-bottom: 2rem;
	}

	@media (min-height: 48rem) {
		padding-top: 3rem;
		padding-bottom: 3rem;
		margin-top: 3rem;
		margin-bottom: 3rem;
	}

	@media (min-width: 36rem) and (min-height: 36rem) {
		box-shadow: var(--focus-glow);
		border: 1px inset var(--paper);
		border-radius: var(--bevels) var(--bevels) 33vw 33vw;
	}

	@media (min-width: 48rem) {
		padding-left: 2rem;
		padding-right: 2rem;
		max-width: min(64ch, 92vw);
	}

	@media (min-width: 64rem) {
		padding-left: 3rem;
		padding-right: 3rem;
		max-width: min(72ch, 92vw);
	}
}

/* cornered like a card, where an arch would cut into the words */
.page.carded {
	border-radius: 2rem;

	/* velvet, woven from sheets whose sizes share no common measure, so that their folds and
	   scuffs never fall together twice and the repeat can't be seen */
	background-color: var(--cloth);
	background-image: url('/bg/decks/velvet-folds.webp'), url('/bg/decks/velvet-crush.webp'),
		url('/bg/decks/velvet-crush.webp'), url('/bg/decks/velvet-pile.webp');
	background-position: -13rem -7rem, -5rem -11rem, 19rem 3rem, 0 0;
	background-size: 131rem 97rem, 43rem 37rem, 71rem 59rem, 20rem 20rem;
	background-blend-mode: overlay;

	.card-image {
		box-shadow: 0 0 0.75rem rgb(0 0 0 / 45%);
	}
}

/* for what needs to be seen side by side */
.wide .page {
	@media (min-width: 64rem) {
		max-width: min(76rem, 92vw);
	}
}

@media (min-width: 36rem) and (min-height: 36rem) {
	.login .page {
		border-radius: 100%;
		section {
			border-radius: var(--bevels);
			padding: 2em 4em;
		}
	}
}

.page h1:first-of-type,
.page h1:first-child,
.page h2:first-child {
	--font-casual: 1;
	--font-mono: 0;
	--font-weight: 888;
}

.page h2,
.page h3,
.page blockquote,
.page p {
	max-width: 48rem;
	margin-left: auto;
	margin-right: auto;
}

.page p {
	line-height: var(--pleading);
	margin: 1em 0;
}

.callout {
	margin: 1.5em 0;
	padding: 1.5em;
	color: var(--ink);
	background-color: var(--ground);
	box-shadow: inset 0 0 0.25rem 0 var(--ink);
	border-radius: var(--bevel);
	--font-casual: 0.75;
	--font-mono: 0;
	--font-weight: 444;
}

.callout strong {
	color: var(--flair);
}

.callout p {
	text-align: left;
	--font-casual: 0.75;
	--font-mono: 0;
	--font-weight: 444;
}

.callout h4 {
	text-align: center;
	font-variant: small-caps;
}

.page .toc {
	display: flex;
	flex-flow: row wrap;
	justify-content: space-around;
	list-style: none;
}

.page .toc li {
	position: relative;
	font-size: 1.125em;
	font-variant: small-caps;
	--font-casual: 0.75;
	--font-mono: 0;
	--font-weight: 666;

	@media (min-width: 48rem) {
		padding: 0 0.5rem;
		flex-basis: 50%;
	}

	@media (min-width: 64rem) {
		padding: 0 1rem;
		flex-basis: 33%;
	}
}

.toc a.btn {
	font-family: var(--font);
	color: var(--flair);
	padding: 0.75rem;
	text-align: center;
}

.page section {
	border: 1px var(--border-style) var(--glow);
	border-radius: var(--bevel);
	margin: 2rem 0;
	padding: 1rem;
	@media (min-width: 36rem) {
		padding: 2rem;
	}
}

section {
	text-align: center;
}

section p,
section li {
	text-align: left;
}

.page h1,
.page h2 {
	text-align: center;
}

.page section h2 {
	text-align: center;
}
</style>
