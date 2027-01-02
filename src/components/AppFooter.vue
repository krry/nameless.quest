<template lang="pug">
footer.footer.font
	.band.context
		h2
			router-link.link(:to="{ name: 'options' }") Options
		dl
			.note(v-for="note in notes" :key="note.label")
				dt {{ note.label }}
				dd
					a.link(v-if="note.source" :href="note.source" target="_blank" rel="noopener") {{ note.value }}
					template(v-else) {{ note.value }}
	nav.band.house(aria-label="About this site")
		router-link.link(:to="{ name: 'about' }") About
		router-link.link(:to="{ name: 'gratitude' }") Gratitude
		button.link(type="button" data-feedback-fish :data-feedback-fish-userid="cached.email") Feedback
		//- the Marseille is licensed for non-commercial use, so we don't ask for tips beside them
		a.link(v-if="!showingCards" href="https://ko-fi.com/kerryourself" target="_blank" rel="noopener") Donate
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';
import { useRoute } from 'vue-router';
import { useFootnotes } from '../composables/footnotes';
import { cached } from '../store/cache';

export default defineComponent({
	name: 'AppFooter',
	setup() {
		const route = useRoute();
		const showingCards = computed(
			() =>
				route.path.startsWith('/cards') || (route.name === 'oracle' && cached.oracle === 'tarot')
		);
		return { cached, notes: useFootnotes(), showingCards };
	},
});
</script>

<style lang="postcss" scoped>
.footer {
	position: relative;
	z-index: 11; /* over the page's shadow */
	padding-bottom: env(safe-area-inset-bottom, 0px);
	font-size: 0.8125rem;
	line-height: 1.5;
	color: var(--ink);
	background-color: var(--ground);
	pointer-events: auto;
}

.band {
	display: flex;
	flex-flow: row wrap;
	align-items: baseline;
	justify-content: center;
	gap: 0.25rem 1.25rem;
	padding: 0.75rem 1rem;
}

/* always here, and a shade deeper than what changes with the page */
.house {
	gap: 0 0.5rem;
	padding: 0 0.5rem;
	background-color: rgb(0 0 0 / 8%);

	/* room for a thumb */
	.link {
		display: inline-block;
		margin: 0;
		padding: 0.75rem 0.5rem;
		font: inherit;
		line-height: inherit;
		color: var(--link);
		background: none;
		border: 0;
		cursor: pointer;
		text-decoration: none;

		@media (min-width: 24rem) {
			padding: 0.75rem;
		}

		&:hover,
		&:focus-visible,
		&.router-link-active {
			text-decoration: underline;
		}
	}
}

h2,
dl,
dt,
dd {
	margin: 0;
	padding: 0;
	font-size: inherit;
	line-height: inherit;
}

dl {
	display: flex;
	flex-flow: row wrap;
	justify-content: center;
	gap: 0.25rem 1.25rem;
}

.note {
	display: flex;
	gap: 0.375rem;
}

/* too narrow for one line, so two tidy columns */
@media (max-width: 35.99rem) {
	.context {
		flex-direction: column;
		align-items: center;
	}

	dl {
		display: grid;
		grid-template-columns: auto auto;
		gap: 0.125rem 0.75rem;
	}

	.note {
		display: contents;
	}

	dt {
		text-align: right;
	}
}

dt {
	opacity: 0.75;
}
</style>
