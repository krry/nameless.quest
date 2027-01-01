<template lang="pug">
//- loading comes before src, since some browsers start fetching as soon as they see src
img.card-image(
	:loading="lazy ? 'lazy' : 'eager'"
	:class="{reversed}"
	:sizes="sizes || `min(100vw, ${widest}px)`"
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
import { deck, getPicture, titleCard } from '../composables/cards';

export default defineComponent({
	name: 'CardImage',
	props: {
		card: {
			type: Object as PropType<Card>,
			required: true,
		},
		reversed: Boolean,
		lazy: Boolean,
		// how wide it will be shown, for the browser to pick a file by
		sizes: {
			type: String,
			default: '',
		},
	},
	setup(props) {
		const picture = computed(() => getPicture(props.card.image, deck.value.sizes));
		// never larger than the picture itself, nor than reads well on a page
		const widest = computed(() => Math.min(picture.value.width, 384));
		const alt = computed(() => titleCard({ card: props.card.id, reversed: props.reversed }));
		return { alt, picture, widest };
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
