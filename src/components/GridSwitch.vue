<template lang="pug">
nav.grid-switch(aria-label="Changes or cards")
	router-link.btn.naked.skinny(:to="{ name: 'changes' }") Changes
	router-link.btn.naked.skinny(:to="{ name: 'cards' }") Cards
</template>

<script lang="ts">
import { defineComponent } from 'vue';

export default defineComponent({
	name: 'GridSwitch',
});
</script>

<style lang="postcss" scoped>
.grid-switch {
	display: flex;
	justify-content: center;
	gap: 1rem;

	.btn {
		margin: 0;
		pointer-events: auto; /* the app around the page lets taps through */
	}

	.router-link-active {
		text-decoration: none;
		color: var(--ink);
		border-bottom: 2px solid var(--flair);
	}
}
</style>
