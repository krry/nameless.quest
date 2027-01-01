import { version } from './package.json';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';
import { replaceCodePlugin as replace } from 'vite-plugin-replace';
import manifestConfig from './manifest.config';
import { assets } from './src/config/website';

// prettier-ignore
export default defineConfig({
	plugins: [
		VitePWA({
			includeAssets: Object.values(assets),
			manifest: manifestConfig,
			registerType: 'autoUpdate',
			workbox: {
				// too heavy to download up front, so each card is kept once it has been seen
				runtimeCaching: [
					{
						urlPattern: /\/cards\/.+\.webp$/,
						handler: 'CacheFirst',
						options: { cacheName: 'cards', cacheableResponse: { statuses: [200] } },
					},
				],
			},
		}),
		vue(),
		replace({
			replacements: [
				{
					from: '__DATE__',
					to: new Date().toISOString(),
				},
				{
					from: '__VERSION__',
					to: version,
				},
			],
		}),
	],
	resolve: {
		alias: [
			// vue-contenteditable require()s vue, which would otherwise give the
			// dev server a second copy of it and crash the journal
			{ find: /^vue$/, replacement: 'vue/dist/vue.runtime.esm-bundler.js' },
		],
	},
	optimizeDeps: {
		include: ['@supabase/supabase-js'],
		exclude: ['path'],
	},
	build: {
		chunkSizeWarningLimit: 1000,
		sourcemap: true,
	},
});
