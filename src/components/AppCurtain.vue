<template lang="pug">
.curtain(:class="{drawn: cfg.curtain, away}" :style="{'--edge': edge === undefined ? undefined : edge + 'px'}")
	.scrim(@click="curtain.close")
	.hung
		button.pull(
			ref="pull"
			type="button"
			aria-controls="curtain"
			:aria-expanded="cfg.curtain ? 'true' : 'false'"
			:aria-label="cfg.curtain ? 'Close menu' : 'Open menu'"
			@click="curtain.toggle"
			)
			span.glyph
		#curtain.cloth(@click="curtain.close")
			.lining
				header#header
					LogoBrand(direction="horiz" size="sm")
						template(#tagline)
							Taglinez
				SiteNav
				ThemeSwitch.themes(v-if="!deckTheme" size="md")
</template>

<script lang="ts">
import { defineComponent, onMounted, onUnmounted, ref } from 'vue';
import { cfg } from '../store';
import SiteNav from './SiteNav.vue';
import LogoBrand from './LogoBrand.vue';
import ThemeSwitch from './ThemeSwitch.vue';
import Taglinez from './Taglinez.vue';
import { deckTheme } from '../store/theme';
import * as curtain from '../utils/curtain';

export default defineComponent({
	name: 'AppCurtain',
	components: {
		ThemeSwitch,
		LogoBrand,
		SiteNav,
		Taglinez,
	},
	setup() {
		const pull = ref<HTMLElement>();

		function closeOnEscape(e: KeyboardEvent) {
			if (e.key !== 'Escape' || !cfg.curtain) return;
			curtain.close();
			pull.value?.focus();
		}

		// out of the way of the words while reading on, and back at the first move upwards
		const away = ref(false);
		let last = 0;

		function follow() {
			const moved = window.scrollY - last;
			if (Math.abs(moved) < 8 && window.scrollY > 8) return;
			away.value = moved > 0 && window.scrollY > 64;
			last = window.scrollY;
		}

		onMounted(() => {
			document.addEventListener('keydown', closeOnEscape);
			window.addEventListener('scroll', follow, { passive: true });
		});
		onUnmounted(() => {
			document.removeEventListener('keydown', closeOnEscape);
			window.removeEventListener('scroll', follow);
		});

		return {
			away,
			cfg,
			curtain,
			deckTheme,
			edge: curtain.edge,
			pull,
		};
	},
});
</script>

<style lang="postcss" scoped>
.curtain {
	--spare: 4rem; /* more cloth above the window, for when it drops too far and springs back */

	/* let go: a tug, then up it snaps */
	--time: 0.42s;
	--spring: cubic-bezier(0.55, -0.2, 0.3, 1.12);

	&.drawn {
		--time: 0.6s;
		--spring: cubic-bezier(0.25, 1.25, 0.4, 1);

		@supports (transition-timing-function: linear(0, 1)) {
			--time: 0.85s;
			--spring: linear(
				0,
				0.036,
				0.127,
				0.248,
				0.382,
				0.516,
				0.641,
				0.751,
				0.843,
				0.917,
				0.973,
				1.013,
				1.04,
				1.055,
				1.062,
				1.063,
				1.059,
				1.052,
				1.044,
				1.035,
				1.027,
				1.02,
				1.013,
				1.008,
				1.004,
				1.001,
				0.998,
				0.997,
				0.996,
				0.996,
				0.996,
				0.996,
				1
			);
		}
	}
}

/* only ever moved, never repainted, so that it stays smooth while a page loads behind it */
.hung {
	position: fixed;
	top: calc(var(--spare) * -1);
	left: 0;
	right: 0;
	z-index: 1002;
	pointer-events: none;
	transform: translate3d(0, calc(var(--spare) - 100%), 0);
	transition: transform var(--time) var(--spring);
	will-change: transform;

	.drawn & {
		transform: none;
	}
}

.cloth {
	--screen: 100vh;

	max-height: calc(var(--screen) + var(--spare) - var(--tab-dim));
	padding: calc(var(--spare) + 0.5rem) 0 1.75rem;
	overflow-x: hidden;
	overflow-y: auto;
	overscroll-behavior: contain;
	pointer-events: auto;
	background-color: var(--ground);
	/* hung a little way out from the window */
	box-shadow: 0 0.125rem 0.25rem rgb(0 0 0 / 35%), 0 0.75rem 1.5rem rgb(0 0 0 / 35%),
		0 2rem 4rem rgb(0 0 0 / 30%);

	/* stitches, the hem they hold, and folds that hang from the rail */
	background-image: repeating-linear-gradient(
			to right,
			var(--dust) 0 0.375rem,
			transparent 0 0.625rem
		),
		linear-gradient(to top, rgb(0 0 0 / 22%), rgb(0 0 0 / 8%) 0.75rem, transparent 0.8125rem),
		linear-gradient(
			to right,
			rgb(0 0 0 / 13%),
			transparent 28%,
			rgb(255 255 255 / 5%) 48%,
			transparent 66%,
			rgb(0 0 0 / 13%)
		),
		linear-gradient(
			to right,
			rgb(0 0 0 / 7%),
			transparent 40%,
			rgb(255 255 255 / 3%) 60%,
			rgb(0 0 0 / 7%)
		);
	background-position: 0 calc(100% - 0.75rem), 0 0, 0 0, 0 0;
	background-repeat: no-repeat, no-repeat, repeat, repeat;
	background-size: 100% 1px, 100% 100%, 5.5rem 100%, 13rem 100%;

	/* hidden, so closed links can't be tabbed to */
	visibility: hidden;
	transition: visibility 0s var(--time);

	@supports (height: 100dvh) {
		--screen: 100dvh;
	}

	.drawn & {
		visibility: visible;
		transition-delay: 0s;
	}
}

/* as wide as the page below it, where there's room to be */
.lining {
	display: grid;
	gap: 0.5rem 1rem;
	align-items: center;
	margin: 0 0.75rem;

	@media (min-width: 48rem) {
		grid-template-columns: 1fr auto;

		nav {
			grid-row: 2;
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 64rem) {
		margin: 0 max(1rem, var(--edge, 1rem));
	}
}

.btn.themes {
	margin: 0 auto;
}

/* hangs from the hem, in line with the page */
.pull {
	position: absolute;
	top: 100%;
	left: var(--edge, 1rem);
	display: flex;
	align-items: center;
	justify-content: center;
	width: var(--tab-dim);
	height: var(--tab-dim);
	margin: 0;
	padding: 0;
	appearance: none;
	cursor: pointer;
	pointer-events: auto;
	background-color: var(--ground);
	border: 0;
	border-radius: 0 0 var(--bevel) var(--bevel);
	box-shadow: 0 0.125rem 0.25rem rgb(0 0 0 / 40%), 0 0.375rem 0.75rem rgb(0 0 0 / 35%),
		inset 0 -1px 0 rgb(255 255 255 / 18%);
	transition: transform 0.3s var(--ease-out-cubic);

	/* touch screens would leave the hover on after a tap */
	@media (hover: hover) {
		&:hover .glyph {
			background-color: var(--flair);
		}
	}

	.away:not(.drawn) &:not(:focus-visible) {
		transform: translateY(-120%);
	}

	&:focus-visible {
		outline: 2px var(--border-style) var(--flair);
		outline-offset: 2px;
	}
}

.glyph {
	width: 2rem;
	height: 2rem;
	background-color: var(--ink);
	-webkit-mask: url('../assets/svg/bagua.svg') center / contain no-repeat;
	mask: url('../assets/svg/bagua.svg') center / contain no-repeat;
	transition: transform var(--time) var(--spring);

	.drawn & {
		transform: rotate(90deg);
	}
}

.scrim {
	position: fixed;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	z-index: 1001;
	background-color: rgb(0 0 0 / 50%);
	opacity: 0;
	visibility: hidden;
	touch-action: none;
	transition: opacity 0.35s, visibility 0.35s;

	.drawn & {
		opacity: 1;
		visibility: visible;
	}
}

@media (prefers-reduced-motion: reduce) {
	.hung,
	.pull,
	.glyph {
		transition: none;
	}
}
</style>
