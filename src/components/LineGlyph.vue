<template lang="pug">
.glyph.font(v-if="noturn"
	:class="size, {ib: inline}, {trigram}, color"
	) {{ glyph }}
Turnable(v-else :class="{trigram}")
	.glyph.font(
		:class="size, {ib: inline}, {trigram}, color"
		) {{ glyph }}
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import Turnable from './Turnable.vue';

export default defineComponent({
	name: 'LineGlyph',
	components: { Turnable },
	props: {
		glyph: {
			type: String,
			default: '',
		},
		size: {
			type: String,
			default: 'xl',
		},
		color: {
			type: String,
			default: 'flair',
		},
		inline: Boolean,
		trigram: Boolean,
		noturn: Boolean,
	},
});
</script>

<style lang="postcss" scoped>
.glyph {
	margin: 0 auto;
}

.glyph.font {
	margin: 0;
	font-family: var(--brush, inherit);
}

.glyph.flair {
	color: var(--brushed, var(--flair));
}

.trigram {
	line-height: 1;
	@media (min-width: 36rem) and (min-height: 36rem) {
		transform-origin: center 56%;
	}
}

.trigram.font {
	margin: unset;
}

.gua .trigram.font {
	margin-top: -0.1618em;
}
</style>
