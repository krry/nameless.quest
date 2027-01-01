<template lang="pug">
footer.footer.font
	h2
		router-link.link(:to="{ name: 'config' }") Config
	dl
		.note(v-for="note in notes" :key="note.label")
			dt {{ note.label }}
			dd
				a.link(v-if="note.source" :href="note.source" target="_blank" rel="noopener") {{ note.value }}
				template(v-else) {{ note.value }}
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useFootnotes } from '../composables/footnotes';

export default defineComponent({
	name: 'AppFooter',
	setup: () => ({ notes: useFootnotes() }),
});
</script>

<style lang="postcss" scoped>
.footer {
	position: relative;
	z-index: 11; /* over the page's shadow */
	display: flex;
	flex-flow: row wrap;
	align-items: baseline;
	justify-content: center;
	gap: 0.25rem 1.25rem;
	padding: 0.75rem 1rem;
	padding-bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
	font-size: 0.8125rem;
	line-height: 1.5;
	color: var(--ink);
	background-color: var(--ground);
	pointer-events: auto;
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
	.footer {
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
