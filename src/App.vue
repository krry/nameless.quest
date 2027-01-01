<template lang="pug">
FeedbackFish(projectId="b186633d70b54b") 
AppCurtain
#app.app.rel
	router-view
ReloadPrompt
</template>

<script lang="ts">
import { defineComponent, onMounted, watchEffect } from 'vue';
import { cfg, set } from './store';
import { FeedbackFish } from '@feedback-fish/vue';
import AppCurtain from './components/AppCurtain.vue';
import { useTimeAgo } from '@vueuse/core';
import { activeTheme, setTheme } from './store/theme';
import ReloadPrompt from './components/ReloadPrompt.vue';
import { useRegisterSW } from 'virtual:pwa-register/vue';

const date = '__DATE__';
const timeAgo = useTimeAgo(date);
const intervalMS = 60 * 60 * 1000;

const { /*offlineReady, needRefresh, */ updateServiceWorker } = useRegisterSW({
	onRegistered(r) {
		console.log('SW registered', r);
		r &&
			setInterval(() => {
				console.log('SW refresh');
				r.update();
			}, intervalMS);
	},
});

export default defineComponent({
	name: 'App',
	components: {
		AppCurtain,
		FeedbackFish,
		ReloadPrompt,
	},
	setup() {
		onMounted(() => {
			setTheme(activeTheme.value);
			window.addEventListener('touchstart', () => set('navvy', true), {
				capture: true,
				passive: true,
			});
			console.log('Built', timeAgo.value);
			updateServiceWorker();
		});

		watchEffect(() => {
			console.log('loading is now', cfg.loading);
		});
	},
});
</script>

<style lang="postcss" scoped>
.app {
	z-index: 1;
	pointer-events: none;
	display: flex;
	flex-direction: row;
}
</style>
