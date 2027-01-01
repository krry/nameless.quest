<template lang="pug">
transition(name="fade")
	Waiter(v-if="cfg.loading")
Page.query(:class="{wide: cached.oracle === 'tarot' && ['turn', 'response'].includes(cached.step)}")
	Spinnable.mrg.mrg2.t
		IconBase(size="96" viewBox="0 0 100 100" iconColor="var(--ink)")
			IconMiracle
	transition(name="slide-fade" appear mode="out-in")
		OracleDraw(v-if="cached.oracle === 'tarot' && cached.step === 'cast'")
		OracleSpread(
			v-else-if="cached.oracle === 'tarot' && ['turn', 'response'].includes(cached.step)"
			@clear="startOver"
			)
		OracleCast(v-else-if="cached.step === 'cast'")
		OracleResponse(v-else-if="cached.step === 'response'" :justCast="justCast" @clear="startOver")
		OracleQuery(v-else)
	Spinnable.mrg.mrg4.t
		IconBase.mrg.mrgs.y(size="72" viewBox="0 0 100 100" iconColor="var(--glow)")
			IconThreeLegs
	OracleInfo(ref="help")
</template>

<script lang="ts">
import { defineComponent, ref, watch } from 'vue';
import { cached } from '../store/cache';
import { clearReading, mendDraw } from '../store/reading';
import { cfg } from '../store';
import Page from './Page.vue';
import Waiter from './Waiter.vue';
import Spinnable from './Spinnable.vue';
import OracleInfo from './OracleInfo.vue';
import OracleCast from './OracleCast.vue';
import OracleDraw from './OracleDraw.vue';
import OracleQuery from './OracleQuery.vue';
import OracleResponse from './OracleResponse.vue';
import OracleSpread from './OracleSpread.vue';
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
		OracleDraw,
		OracleQuery,
		OracleResponse,
		OracleSpread,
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

		if (props.fresh) clearReading();
		mendDraw();

		return {
			cfg,
			help,
			cached,
			justCast,
			startOver: clearReading,
		};
	},
});
</script>
<style lang="postcss" scoped>
.page {
	padding: 0;
}
</style>
