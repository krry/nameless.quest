<template lang="pug">
.menu(:class="{compact: allGone, active: cfg.drawer}")
	button.menu-tab(
		ref="tab"
		type="button"
		aria-controls="drawer"
		:aria-expanded="cfg.drawer ? 'true' : 'false'"
		:aria-label="cfg.drawer ? 'Close menu' : 'Open menu'"
		@click="drawer.toggle"
		)
		span.menu-glyph
	.scrim(@click="drawer.close")
	#drawer.drawer(@click="drawer.close")
		header#header
			LogoBrand(direction="horiz" size="sm")
				template(#tagline)
					Taglinez
		SiteNav
		ThemeSwitch.themes(v-if="!deckTheme" size="md")
</template>

<script lang="ts">
import { defineComponent, computed, onMounted, onUnmounted, ref } from 'vue';
import { cfg } from '../store';
import SiteNav from './SiteNav.vue';
import LogoBrand from './LogoBrand.vue';
import ThemeSwitch from './ThemeSwitch.vue';
import Taglinez from './Taglinez.vue';
import { deckTheme } from '../store/theme';
import * as drawer from '../utils/drawer';

export default defineComponent({
	name: 'AppDrawer',
	components: {
		ThemeSwitch,
		LogoBrand,
		SiteNav,
		Taglinez,
	},
	setup() {
		const tab = ref<HTMLElement>();
		const allGone = computed(
			() =>
				cfg.consulted &&
				cfg.perused &&
				cfg.journaled &&
				cfg.configured &&
				cfg.metafied &&
				cfg.consulted &&
				cfg.thanked &&
				cfg.fedback
		);

		function closeOnEscape(e: KeyboardEvent) {
			if (e.key !== 'Escape' || !cfg.drawer) return;
			drawer.close();
			tab.value?.focus();
		}

		onMounted(() => document.addEventListener('keydown', closeOnEscape));
		onUnmounted(() => document.removeEventListener('keydown', closeOnEscape));

		return {
			deckTheme,
			cfg,
			tab,
			drawer,
			allGone,
		};
	},
});
</script>

<style lang="postcss" scoped>
.menu {
	/* always leaves room beside the drawer for its tab */
	--drawer-width: min(var(--drawer-dim), calc(100vw - 4rem));
	--tuck: var(--pad-50);
	--slide: var(--beat-2) var(--ease-out-circ);

	&.compact {
		--drawer-dim: 17rem;
	}
}

.menu-tab {
	position: fixed;
	top: var(--pad1);
	/* its left edge stays tucked behind the drawer, so the two read as one piece */
	left: calc(var(--tuck) * -1);
	z-index: 1002;
	display: flex;
	align-items: center;
	justify-content: center;
	width: calc(var(--tab-dim) + var(--tuck));
	height: var(--tab-dim);
	margin: 0;
	padding: 0 0 0 var(--tuck);
	appearance: none;
	cursor: pointer;
	background-color: var(--ground);
	border: 0;
	border-radius: 0 var(--bevel) var(--bevel) 0;
	/* --inglow grows with the window, and on a wide one it would flood the tab */
	box-shadow: inset 0 0 2px 1px var(--glow), inset 0 0 6px 1px var(--glow);
	transition: transform var(--slide), background-color var(--beat-2);

	/* touch screens would leave the hover on after a tap */
	@media (hover: hover) {
		&:hover {
			background-color: var(--silk);
		}
	}

	&:focus-visible {
		outline: 2px var(--border-style) var(--flair);
		outline-offset: 2px;
	}
}

.menu-glyph {
	width: 2rem;
	height: 2rem;
	/* one colour, so it stands clear of the glow around the tab */
	background-color: var(--ink);
	-webkit-mask: url('../assets/svg/bagua.svg') center / contain no-repeat;
	mask: url('../assets/svg/bagua.svg') center / contain no-repeat;
	transition: transform var(--slide);
}

.scrim {
	position: fixed;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	z-index: 1001;
	background-color: rgba(0, 0, 0, 0.5);
	opacity: 0;
	visibility: hidden;
	touch-action: none;
	transition: opacity var(--slide), visibility var(--slide);
}

.drawer {
	position: fixed;
	top: 0;
	bottom: 0;
	left: 0;
	z-index: 1002;
	display: flex;
	flex-flow: column nowrap;
	width: var(--drawer-width);
	padding: var(--pad-50) var(--pad1) var(--lead);
	overflow-x: hidden;
	overflow-y: auto;
	overscroll-behavior: contain;
	background: var(--ground);
	box-shadow: var(--inglow);
	/* hidden, so closed links can't be tabbed to */
	visibility: hidden;
	transform: translateX(-100%);
	transition: transform var(--slide), visibility var(--slide);
}

.active {
	.drawer {
		visibility: visible;
		transform: translateX(0);
	}

	.scrim {
		opacity: 1;
		visibility: visible;
	}

	.menu-tab {
		transform: translateX(var(--drawer-width));
	}

	.menu-glyph {
		transform: rotate(90deg);
	}
}

header {
	flex: none;
}

.btn.themes {
	flex: none;
	margin: auto auto 0;
}
</style>
