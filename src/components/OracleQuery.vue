<template lang="pug">
.above
    h1.mrgb0.rel.clickable(
        @click="curious = true"
    )
        | Welcome to the Oracle
        transition.under(name="popup")
            aside.exposition.abs.r.l.pad.pads.y.x.font.sm.bevel(
                v-if="curious"
            )
                .close.abs.t.r(@click.stop="curious = false") ⓧ
                h3.mrg.mrg-25.b
                    span.big The Yìjīng
                    small &nbsp;aka&nbsp;
                        HanziChar(
                            char="易"
                            pinyin="Yì"
                            size="md"
                            place="over"
                            reveal
                            )
                        HanziChar(
                            char="經"
                            pinyin="Jīng"
                            size="md"
                            place="over"
                            reveal
                            )
                pre.text.thin
                    | reaches back through known time to retrieve our rememberance of now from the Source we share. Each day we may approach the Yìjīng (aka the I Ching, or the Classic Book of Change) to give ourselves a moment of pause to peer down deep inside, into the well of being that silent pool of peace and certainty seated at the root of heart center.
    section.dyn.flex.col
        h2.oracle-question.mrg.mrg-25.b What do you wonder?
        .field.dyn
            textarea#query.query(
                v-autoresize
                v-model="cached.query"
                placeholder='"How do I choose?"'
                :rows="1"
                @keydown.meta.enter.exact="offerOracles"
                @keydown.ctrl.enter.exact="offerOracles"
                @keydown.enter.exact="e => e.isComposing || e.preventDefault()"
                @keyup.enter.exact.prevent.stop.capture="offerOracles"
                )
            transition(name="slide-fade" appear)
                .oracles(role="group" aria-label="Choose an oracle")
                    button.btn.text.thicc(ref="first" type="button" @click="askTheOracle('yi')" :disabled="!cached.query.trim()")
                        IconBase(size="48" viewBox="0 0 1000 1125")
                            IconCrystalBall
                        span Ask Yī
                    button.btn.text.thicc(type="button" @click="askTheOracle('tarot')" :disabled="!cached.query.trim()")
                        IconBase(size="48" viewBox="0 0 100 104")
                            IconCards
                        span Draw cards
</template>

<script lang="ts">
import { defineComponent, reactive, ref, toRefs } from 'vue';
import { cached, cache, uncache } from '../store/cache';
import { cfg } from '../store';
import Page from './Page.vue';
import IconBase from '../icons/IconBase.vue';
import HanziChar from './HanziChar.vue';
import IconCards from '../icons/IconCards.vue';
import IconCrystalBall from '../icons/IconCrystalBall.vue';

export default defineComponent({
	name: 'OracleQuery',
	components: {
		Page,
		HanziChar,
		IconBase,
		IconCards,
		IconCrystalBall,
	},
	setup() {
		const rx = reactive({
			curious: false,
		});

		const first = ref<HTMLButtonElement>();

		// Enter leads to the two oracles, but doesn't choose between them
		function offerOracles() {
			first.value?.focus();
		}

		function askTheOracle(oracle: 'yi' | 'tarot') {
			cache('query', cached.query);
			if (oracle === 'tarot') cache('oracle', oracle);
			else uncache('oracle');
			cache('step', 'cast');
		}

		return {
			cfg,
			cached,
			askTheOracle,
			first,
			offerOracles,
			...toRefs(rx),
		};
	},
});
</script>

<style lang="postcss" scoped>
.feedback {
	order: 6;
}

.oracles {
	order: 5;
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.5rem;
	width: 100%;
	max-width: 20rem;
	margin-top: 1rem;

	.btn {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		width: 100%;
		margin: 0;
		padding: 0.75rem 0.25rem;
		font-size: 1rem;
		white-space: nowrap;

		@media (min-width: 27rem) {
			font-size: 1.125rem;
		}
	}
}

.outro {
	order: 3;
}

.query {
	max-width: 40ch;
	order: 2;
	/* TODO: make this font bigger with the fancy placeholder */
}

.intro {
	order: 1;
}

.lbl.intro {
	margin-top: -1em;
}

.brand,
.field {
	flex: 1 0 auto;
}

.mrgb0 {
	margin-bottom: 0;
}

.lbl {
	margin: 0.5rem 0;
	opacity: 0.75;
	--font-casual: 0.75;
	--font-mono: 0;
	--font-weight: 555;
}

.field textarea.invalid {
	margin-bottom: 0;
}

.exposition {
	background: var(--paper);
	border: 0px solid var(--glow);
	box-shadow: var(--inglow);
	overflow-y: auto;
	z-index: 15;
	margin: 1rem auto;
}

.big {
	font-size: 1.5em;
}
</style>
