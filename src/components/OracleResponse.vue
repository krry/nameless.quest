<template lang="pug">
#oracle_response.response.flex.wrap.mid(v-if="hexs")
	.whole.flex.string
		button.btn.naked(
			type="button"
			title="New Cast"
			@click="$emit('clear')"
			) ♽ New Cast
	blockquote.mrg.mrg1.b
		h2 {{cached.query.trim()}}
	.flex.around.mid.wrap.whole
		.font.sm.alcenter.mrg.mrg-50.b Yì says…
		.lines.whole.font.alcenter.font
			IconBase.line(
				v-for="char in [...cached.toss]"
				:key="symbolize(char).toString()"
				height="36"
				width="20"
				size="48"
				)
				component( :is="lineIconByNumber(char)" )
		.font.sm.alcenter.mrg.mrg-50.t
			| {{ cached.toss }}
	section.col.half.dyn.align-start.mrg.mrg1.x(
		v-for="(hex, index) in hexs"
		:key="symbolize(hex.binary).toString()"
		)
		h3
			| {{ index === 0 ? "𐡷 Being 𐡸" : "𐡸 Becoming 𐡷" }}
			hr.divider
			router-link.btn.outline(:to="'/changes/'+hex.kingwen")
				span {{ cfg.wenny ? hex.kingwen : hex.octal }}
				span {{ " " + hex.names.english }}
		.flex.mid
			.col.dyn.more.flex.mid.mrg.mrg2.r
				h3.font.x2l
					HanziChar(
						v-for="(char, i) in hex.names.chinese.split('')"
						:key="symbolize(char).toString()"
						:char="char"
						:pinyin="hex.names.pinyin.split(' ')[i]"
						size="lg"
						place="side"
						reveal)
			.col.dyn.less.flex.mid.mrg.mrg1.r
				LineGlyph(
					:glyph="hex.hexagram"
					size="x5l"
					)
	.whole.flex.string
		button.btn.naked(
			type="button"
			title="Start Over"
			@click="$emit('clear')"
			) ♽ Start Over
		router-link.btn.naked(:to="{ name: 'history' }" title="Saved in your Journal") ✓ Journaled
</template>

<script lang="ts">
import { computed, defineComponent, onMounted } from 'vue';
import VueScrollTo from 'vue-scrollto';
import { useHexagrams } from '../composables/hexagrams';
import IconBase from '../icons/IconBase.vue';
import IconEight from '../icons/IconEight.vue';
import IconNine from '../icons/IconNine.vue';
import IconSeven from '../icons/IconSeven.vue';
import IconSix from '../icons/IconSix.vue';
import { cfg } from '../store';
import { cached } from '../store/cache';
import { activeLots, setLots } from '../store/lots';
import { addRoll } from '../store/rolls';
import { lineIconByNumber, symbolize } from '../utils';
import { parseTossToBinary } from '../utils/tosses';
import HanziChar from './HanziChar.vue';
import LineGlyph from './LineGlyph.vue';

export default defineComponent({
	name: 'OracleResponse',
	components: {
		IconBase,
		IconSix,
		IconSeven,
		IconEight,
		IconNine,
		LineGlyph,
		HanziChar,
	},
	props: {
		justCast: Boolean,
	},
	emits: ['clear'],
	setup(props) {
		setLots(parseTossToBinary(cached.toss));
		const { getHexagramByBin } = useHexagrams();
		const hexs = computed(() => activeLots.value.map((l: string) => getHexagramByBin(l)));
		// console.log('hexs', hexs.value)

		// every reading goes straight into the journal, so starting over loses nothing
		addRoll({
			moment: new Date().toISOString(),
			query: cached.query,
			toss: cached.toss,
		});

		onMounted(() => {
			if (props.justCast) VueScrollTo.scrollTo('#oracle_response', 500);
		});

		return {
			cfg,
			hexs,
			cached,
			symbolize,
			lineIconByNumber,
		};
	},
});
</script>

<style lang="postcss" scoped>
.response {
	border-color: var(--flair);
}

.response blockquote h2 {
	margin-bottom: 0;
}

h3 {
	margin-bottom: 0.25em;
}

/* let the readings fit within a phone */
@media (max-width: 35.99rem) {
	section.col {
		margin-left: 0;
		margin-right: 0;
		padding-left: 0.5rem;
		padding-right: 0.5rem;
	}

	section.col .col {
		margin-right: 0;
	}
}
</style>
