<template lang="pug">
.left
	h2
		button.btn.naked.back(@click="goBack") ←
		span  Divining the Answer…
	section.cast
		.dyn.holding(v-if="cached.query" :class="{virtual}")
			blockquote#query
				h2 {{cached.query.trim()}}
			transition(name="slide-fade" mode="out-in")
				LineStack(v-if="virtual" :toss="cached.toss")
				h3.center(v-else-if="cached.toss.length === 0")
					| Holding this question
					br
					| gently in mind
					br
					a.tute#flip(
						@click="showCoinsHelp"
						) let the coins flip
				.glyphs.left.rtl(v-else)
					IconBase.line(
						v-for="char in [...cached.toss]"
						:key="symbolize(char).toString()"
						:class="{valid: validToss}"
						:iconName="getLineName(char)"
						)
						component( :is="lineIconByNumber(char)" )
		.tossing
			.field.toss(v-if="!virtual")
				IconBase.abs.l(
					size="48"
					iconColor="var(--ink)"
					viewBox="0 0 50000 62500")
					IconCoinFlip
				//- TODO: on change, style non-allowed characters red
				input#toss.rtl.ib.mrg.mrg3.x(
					type="tel"
					v-model="cached.toss"
					:maxlength="6"
					min="666666"
					max="999999"
					autofocus
					pattern="[6-9]{1,6}"
					placeholder="678789"
					@keydown.meta.enter.exact="saveToss"
					@keydown.ctrl.enter.exact="saveToss"
					@keyup.enter.exact="saveToss"
					@focus="scrollTo('.cast')"
				)
				IconBase.abs.r(
					size="48"
					iconColor="var(--ink)"
					viewBox="0 0 512 640")
					IconCoin
			transition(name="slide-fade" mode="out-in" appear)
				.gua-or-recast(v-if="validToss")
					button.btn.over.lg.go(@click="saveToss") Let's 卦 Gua
					button.btn.naked.skinny.recast(
						type="button"
						@click="fakeCoins"
						) Cast again
				.fake-coins(v-else)
					button.btn.outline.over.flipper(
						:class="{flipping}"
						@click="fakeCoins"
						) 🤸 Flip Coins Virtually 🪙
</template>

<script lang="ts">
import { defineComponent, ref, computed, nextTick, onBeforeUnmount } from 'vue';
import LineStack from './LineStack.vue';
import IconSix from '../icons/IconSix.vue';
import IconSeven from '../icons/IconSeven.vue';
import IconEight from '../icons/IconEight.vue';
import IconNine from '../icons/IconNine.vue';
import IconBase from '../icons/IconBase.vue';
import IconCoin from '../icons/IconCoin.vue';
import IconCoinFlip from '../icons/IconCoinFlip.vue';
import { generateRandomToss } from '../utils/tosses';
import { cached, cache, uncache } from '../store/cache';
import VueScrollTo from 'vue-scrollto';
import { symbolize, lineIconByNumber } from '../utils';

export default defineComponent({
	name: 'OracleCast',
	components: {
		LineStack,
		IconSix,
		IconSeven,
		IconEight,
		IconNine,
		IconBase,
		IconCoin,
		IconCoinFlip,
	},
	setup() {
		const noCoins = ref(false);
		const flipping = ref(false);
		// virtual casts stack their lines instead of using the text input
		const virtual = ref(false);
		let typer: number | undefined;

		const validToss = computed(() => {
			// ensure that the toss is exactly six 6s, 7s, 8s, & 9s
			return /^[6-9]{6}$/.test(cached.toss);
		});

		function saveToss() {
			if (!validToss.value) return;
			cache('toss', cached.toss.split('').reverse().join(''));
			cache('step', 'response');
		}

		function fakeCoins() {
			// one cast at a time, starting from a clean slate
			if (flipping.value) return;
			cached.toss = '';
			virtual.value = true;
			nextTick(() => VueScrollTo.scrollTo('.cast'));
			const fakeFlips = generateRandomToss().toString().split('');
			let i = 0;
			flipping.value = true;
			typer = window.setInterval(() => {
				cached.toss += fakeFlips[i];
				i++;
				if (i === fakeFlips.length) {
					stopFlipping();
				}
			}, 1618);
		}

		function stopFlipping() {
			flipping.value = false;
			window.clearInterval(typer);
		}

		onBeforeUnmount(stopFlipping);

		function getLineName(char: string): string {
			switch (char) {
				case '6':
					return 'old yin • firming';
				case '7':
					return 'yang • firm';
				case '8':
					return 'yin • open';
				case '9':
					return 'old yang • opening';
				default:
					return '';
			}
		}

		function showCoinsHelp() {
			cache('help', '4coin');
			setTimeout(() => VueScrollTo.scrollTo('#help4Coins'), 777);
		}

		function goBack() {
			cache('step', 'query');
			uncache('toss');
		}

		return {
			cached,
			flipping,
			virtual,
			noCoins,
			saveToss,
			symbolize,
			fakeCoins,
			getLineName,
			showCoinsHelp,
			lineIconByNumber,
			validToss,
			goBack,
			scrollTo: VueScrollTo.scrollTo,
		};
	},
});
</script>

<style lang="postcss" scoped>
.back {
	margin-right: 0.5rem;
	font-size: 1.2em;
	padding: 0.25rem;
}

.brand,
.holding,
.tossing {
	flex: 1 0 auto;
}

.tossing {
	text-align: center;
}

h2 {
	margin: 1em 0 0.5em;
}

.toss {
	margin: 1em 0;
}

.toss input[type='tel'] {
	font-size: 2em;
	width: 8ch;
}

/* leave small screens room for the stacked lines and the buttons */
@media (max-width: 27rem) {
	.virtual h2 {
		font-size: 1.25rem;
		margin: 0;
	}
}

.recast {
	display: block;
	text-decoration: underline;
}

.line {
	height: 3em;
	width: 1em;
	margin: 0 0.125em;
}

.line.valid {
	color: var(--good);
}

.rtl {
	direction: rtl;
	unicode-bidi: bidi-override;
	text-align: center;
}

.flip-enter-active,
.flip-leave-active {
	transition-property: transform, opacity;
	transition-duration: var(--beat);
	transition-timing-function: var(--ease-out-circ);
	transform-origin: center;
}

.flip-enter-to,
.flip-leave-from {
	transform: rotateX(0);
}

.flip-enter-from,
.flip-leave-to {
	transform: rotateX(180deg);
}

.flipper {
	animation-name: flipper;
	animation-iteration-count: infinite;
	animation-timing-function: linear;
	animation-play-state: paused;
	animation-duration: var(--2beat);
	line-height: 1;
	/* padding: 1em; */
}

.flipper.flipping {
	animation-play-state: running;
	animation-delay: 618ms;
}

@keyframes flipper {
	0% {
		transform: rotateX(0);
	}
	6% {
		transform: rotateX(-180deg);
	}
	12% {
		transform: rotateX(0);
	}
	18% {
		transform: rotateX(-180deg);
	}
	25% {
		transform: rotateX(0);
	}
}
</style>
