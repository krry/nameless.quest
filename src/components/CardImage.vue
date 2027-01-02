<template lang="pug">
//- loading comes before src, since some browsers start fetching as soon as they see src
img.card-image(
	:loading="lazy ? 'lazy' : 'eager'"
	:decoding="lazy ? 'async' : 'sync'"
	:class="{reversed}"
	:sizes="sizes || sizesFor(card.deck)"
	:srcset="picture.srcset"
	:src="picture.src"
	:alt="alt"
	:width="picture.width"
	:height="picture.height"
	:style="{maxWidth: widest + 'px'}"
	)
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue';
import { Card } from '../schema';
import { getPicture, sizesFor, widestFor } from '../composables/cards';

export default defineComponent({
	name: 'CardImage',
	props: {
		card: {
			type: Object as PropType<Card>,
			required: true,
		},
		facedown: Boolean,
		reversed: Boolean,
		lazy: Boolean,
		// how wide it will be shown, for the browser to pick a file by
		sizes: {
			type: String,
			default: '',
		},
	},
	setup(props) {
		const picture = computed(() =>
			getPicture(props.facedown ? props.card.deck.back : props.card.image, props.card.deck.sizes)
		);
		const widest = computed(() => widestFor(props.card.deck));
		const alt = computed(() => {
			if (props.facedown) return 'A card, face down';
			return props.reversed ? `${props.card.title}, reversed` : props.card.title;
		});
		return { alt, picture, sizesFor, widest };
	},
});
</script>

<style lang="postcss" scoped>
.card-image {
	display: block;
	width: 100%;
	height: auto;
	border-radius: 0.5rem;

	&.reversed {
		transform: rotate(180deg);
	}
}
</style>
