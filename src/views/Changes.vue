<template lang="pug">
GridSwitch.over-grid
HexaGrid
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import GridSwitch from '../components/GridSwitch.vue';
import HexaGrid from '../components/HexaGrid.vue';
import { clearLots } from '../store/lots';

export default defineComponent({
	name: 'ChangesHome',
	components: {
		GridSwitch,
		HexaGrid,
	},
	mounted() {
		window.addEventListener('keydown', e => {
			if (e.key === 'Escape') clearLots();
		});
	},
	unmounted() {
		window.removeEventListener('keydown', e => {
			if (e.key === 'Escape') clearLots();
		});
	},
});
</script>

<style lang="postcss" scoped>
.over-grid {
	position: absolute;
	top: 0.75rem;
	left: 0;
	right: 0;
	z-index: 20;
	width: fit-content;
	margin: 0 auto;
	padding: 0.25rem 0.75rem;
	/* so it can be read over any backdrop */
	background: var(--silk);
	border-radius: var(--bevel);
}
</style>
