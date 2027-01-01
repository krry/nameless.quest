<template lang="pug">
transition(name="fade")
	Waiter(v-if="cfg.loading")
Page.query
	Spinnable.mrg.mrg2.t
		IconBase(size="96" viewBox="0 0 100 100" iconColor="var(--ink)")
			IconMiracle
	transition(name="slide-fade" appear mode="out-in")
		OracleCast(v-if="cached.step === 'cast'")
		OracleResponse(v-else-if="cached.step === 'response'" :justCast="justCast" @clear="startOver")
		OracleQuery(v-else)
	Spinnable.mrg.mrg4.t
		IconBase.mrg.mrgs.y(size="72" viewBox="0 0 100 100" iconColor="var(--glow)")
			IconThreeLegs
	OracleInfo(ref="help")
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue';
import { cached, uncache } from '../store/cache';
import { cfg } from '../store';
import Page from './Page.vue';
import Waiter from './Waiter.vue';
import Spinnable from './Spinnable.vue';
import OracleInfo from './OracleInfo.vue';
import OracleCast from './OracleCast.vue';
import OracleQuery from './OracleQuery.vue';
import OracleResponse from './OracleResponse.vue';
import IconBase from '../icons/IconBase.vue';
import IconMiracle from '../icons/IconMiracle.vue';
import IconThreeLegs from '../icons/IconThreeLegs.vue';

export default defineComponent({
	name: 'OraclePage',
	components: {
		Page,
		Waiter,
		Spinnable,
		OracleInfo,
		OracleCast,
		OracleQuery,
		OracleResponse,
		IconBase,
		IconMiracle,
		IconThreeLegs,
	},
	props: {
		fresh: Boolean,
	},
	setup(props) {
		const help = ref();
		const justCast = ref(false);

		// tells a new reading from one we're coming back to
		watch(
			() => cached.step,
			(step, previous) => (justCast.value = step === 'response' && previous === 'cast')
		);

		function startOver() {
			uncache('query');
			uncache('toss');
			uncache('step');
		}

		if (props.fresh) startOver();

		return {
			cfg,
			help,
			cached,
			justCast,
			startOver,
		};
	},
});
</script>
<style lang="postcss" scoped>
.page {
	padding: 0;
}
</style>
