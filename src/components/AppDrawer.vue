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
		ThemeSwitch.themes(size="md")
</template>

<script lang="ts">
import { defineComponent, computed, onMounted, onUnmounted, ref } from 'vue';
import { cfg } from '../store';
import SiteNav from './SiteNav.vue';
import LogoBrand from './LogoBrand.vue';
import ThemeSwitch from './ThemeSwitch.vue';
import Taglinez from './Taglinez.vue';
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
	--slide: var(--beat-2) var(--ease-out-circ);

	&.compact {
		--drawer-dim: 17rem;
	}
}

.menu-tab {
	position: fixed;
	top: 0.5rem;
	left: 0;
	z-index: 1003;
	display: flex;
	align-items: center;
	justify-content: center;
	width: var(--tab-dim);
	height: var(--tab-dim);
	margin: 0;
	padding: 0;
	appearance: none;
	cursor: pointer;
	background-color: var(--paper);
	border: 2px solid var(--glow);
	border-left: 0;
	border-radius: 0 var(--bevel) var(--bevel) 0;
	box-shadow: 0 0 0.25rem var(--glow);
	transition: transform var(--slide), background-color var(--beat-2), box-shadow var(--beat-2);

	&:hover,
	&:focus-visible {
		outline: none;
		border-color: var(--flair);
		background-color: var(--ground);
		box-shadow: 0 0 0.5rem 0.125rem var(--glow);
	}
}

.menu-glyph {
	width: 2rem;
	height: 2rem;
	background: url('../assets/svg/bagua.svg') center / contain no-repeat;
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
	padding: 0.5rem 1rem;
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
