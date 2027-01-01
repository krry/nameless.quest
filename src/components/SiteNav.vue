<template lang="pug">
nav.flex.col
	ul.site-nav
		li
			router-link.btn.outline(
				:to="{ name: 'oracle' }"
				@click="set('consulted', true)"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 100 125")
					IconMiracle
				span(v-if="!cfg.consulted") Ask the{{' '}}
				span Oracle
		li
			router-link.btn.naked(
				:to="{ name: 'changes' }"
				@click="set('perused', true)"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconOpenBook
				span(v-if="!cfg.perused") See the{{' '}}
				span Changes
		li
			router-link.btn.naked(
				:to="{ name: 'journal' }"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconSpellBook
				span(v-if="!cfg.journaled") Start a{{' '}}
				span Journal
		li
			router-link.btn.naked(
				:to="{ name: 'config' }"
				@click="set('configured', true)"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconCauldron
				| Config
				span(v-if="!cfg.configured") ure
		li
			router-link.btn.naked(
				:to="{ name: 'about' }"
				@click="set('metafied', true)"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconCrystalBall
				| About{{' '}}
				span(v-if="!cfg.metafied") This
		//- li
		//- 	router-link.btn.naked(
			:to="{ name: 'source' }"
				@click="set('consulted', true)"
			tabindex="0"
			)
		//- 		IconBase(size="40" viewBox="0 0 100 125")
		//- 			IconMiracle
		//- 		| Source
		li
			router-link.btn.naked(
				:to="{ name: 'gratitude' }"
				@click="set('thanked', true)"
				tabindex="0"
				)
				IconBase(size="40" viewBox="0 0 1000 1250")
					IconCandles
				span(v-if="!cfg.thanked") Gratitude
				span(v-if="cfg.thanked") Thanks
		li
			a.btn.naked(
				@click.stop="set('fedback', true)"
				tabindex="0"
				data-feedback-fish
				:data-feedback-fish-userid="cached.email"
				)
				IconBase(size="36" viewBox="0 0 17 21")
					IconConversation
				span(v-if="!cfg.fedback") Send Feedback
				span(v-if="cfg.fedback") Feedback?
		//- the Marseille is licensed for non-commercial use, so we don't ask for tips beside them
		li(v-if="!showingCards")
			AppLink.btn.naked(to="https://ko-fi.com/kerryourself")
				IconBase(size="36" viewBox="0 0 512 640")
					IconCoin
				span I love this
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { cfg, set } from '../store';
import { cached } from '../store/cache';
import AppLink from './AppLink.vue';
import IconBase from '../icons/IconBase.vue';
import IconCoin from '../icons/IconCoin.vue';
import IconScroll from '../icons/IconScroll.vue';
import IconCandles from '../icons/IconCandles.vue';
import IconMiracle from '../icons/IconMiracle.vue';
import IconJournal from '../icons/IconJournal.vue';
import IconCauldron from '../icons/IconCauldron.vue';
import IconOpenBook from '../icons/IconOpenBook.vue';
import IconSpellBook from '../icons/IconSpellBook.vue';
import IconCrystalBall from '../icons/IconCrystalBall.vue';
import IconConversation from '../icons/IconConversation.vue';

export default defineComponent({
	name: 'SiteNav',
	components: {
		AppLink,
		IconBase,
		IconCoin,
		IconScroll,
		IconMiracle,
		IconJournal,
		IconCauldron,
		IconCandles,
		IconOpenBook,
		IconSpellBook,
		IconCrystalBall,
		IconConversation,
	},
	setup() {
		return {
			cfg,
			set,
			cached,
		};
	},
	computed: {
		showingCards(): boolean {
			const drawing = this.$route.name === 'oracle' && cached.oracle === 'tarot';
			return drawing || this.$route.path.startsWith('/cards');
		},
		isProd(): boolean {
			return process.env.NODE_ENV === 'production';
		},
	},
});
</script>

<style lang="postcss" scoped>
.site-nav li:before {
	display: none;
}

nav {
	--row: 3rem;
	text-align: left;
}

nav ul.site-nav {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.25rem;

	@media (min-width: 48rem) {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
}

nav ul,
nav li {
	display: block;
	list-style: none;
	margin: 0;
	padding: 0;
	color: var(--ink);
}

nav .btn {
	display: block;
	width: 100%;
	height: var(--row);
	line-height: calc(var(--row) - 4px);
	margin: 0;
	padding: 0 0.25rem;
	font-size: 0.875rem;

	@media (min-width: 24rem) {
		padding: 0 0.5rem;
	}

	@media (min-width: 64rem) {
		font-size: 0.9375rem;
	}

	--font-casual: 0.75;
	--font-mono: 0;
	--font-weight: 555;
	text-decoration: none;
	white-space: nowrap;
}

nav .btn svg {
	width: 1.75rem;
	height: calc(var(--row) * 0.6);
	margin-right: 0.375rem;
}
</style>
