<template lang="pug">
transition(name="fade")
	Waiter(v-if="cfg.loading")
transition(name="fade")
	Page.journal
		NamePromptModal(
			:isVisible="showNamePrompt"
			@name-submitted="handleNameSubmitted"
			@modal-closed="handleModalClosed"
		)
		Spinnable.mrg.mrg2.t
			IconBase(viewBox="0 0 1000 1250" size="128" iconColor="var(--ink)")
				IconSpellBook
		h1.head.xxl
			| The Journal of 
			contenteditable.username(
				tag="span"
				v-model="userProfile.name"
				:noNL="true"
				@blur="saveName(userProfile.name)"
			) {{ userProfile.name !== "" ? userProfile.name : "Who" }}
		h2 Conversations with the Oracle
		.section(v-if="rolls && rolls.length < 10")
			router-link.btn.lg.outline(:to="{name: 'oracle', params: {reset: 'true'}}") Start a new entry
		.flex.row.wrap.mid.string(v-if="rolls && rolls.length > 0")
			section.roll.rel(
				v-for="roll in rolls"
				:key="roll.id"
				)
				time.moment.mono.thicc.alright(
					:datetime="rollMomentToDate(roll)"
					) {{ rollMomentToDate(roll) }}
				blockquote.query.mrg0
					h2
						router-link.review(
							v-if="canReview(roll)"
							:to="{ name: 'oracle' }"
							:title="roll.oracle === 'tarot' ? 'See the cards again' : 'See the lines again'"
							@click.capture="reviewReading(roll)"
							) {{ roll.query?.trim() || 'Unspoken' }}
						template(v-else) {{ roll.query }}
					ol.draw.font.lg(v-if="roll.oracle === 'tarot'")
						li(v-for="(drawn, index) in roll.draw" :key="drawn.card")
							small.position(v-if="roll.draw.length > 1") {{ getSpread(roll.spread)?.places[index]?.name }}
							router-link.btn.naked.skinny(
								v-if="getCard(drawn.card, roll.deck)"
								:to="linkToCard(getCard(drawn.card, roll.deck))"
								) {{ titleCard(drawn, roll.deck) }}
							span(v-else) {{ titleCard(drawn) }}
					template(v-else)
						h3.x2l.font {{ roll.toss }}
						.lines.whole.font.alcenter.mrg.mrgs.y
							IconBase.line(
								v-for="char in [...roll.toss]"
								:key="symbolize(char).toString()"
								height="36"
								width="20"
								size="48"
								)
								component( :is="lineIconByNumber(char)" )
						.flex.wrap.mid.string(v-if="roll.toss")
							router-link.btn.naked.mrg.mrg1.x.y.skinny.block(
								v-for="bin in parseTossToBinary(roll.toss)"
								:key="symbolize(bin)"
								:to="'/changes/' + getWenByBin(bin)"
								) {{ getWenByBin(bin) + '. ' + getEnglishNameByBin(bin) }}
				.field
					label.font.lg(for="notes") Context/Notes/Insight
					textarea#notes(
						v-autoresize
						v-model.lazy="roll.notes"
						@blur="updateRoll(roll)"
					)
				button.close.abs.t.r(
					type="button"
					aria-label="Delete this entry"
					@click.stop="removeRoll(roll)"
					) ⓧ
		hr.dinkus.fleur.xxl
		h3.head.lg Want to fuel development?
		AppLink.outline.btn(to="https://ko-fi.com/kerryourself") 🍕 Feed the Devs 🐻
.undo(role="status")
	transition(name="fade")
		.undo-toast(v-if="deleted")
			span Entry deleted
			button.btn.naked(type="button" @click="undoRemove") Undo
</template>

<script lang="ts">
import { defineComponent, onUnmounted, ref, watchEffect } from 'vue';
import { Roll } from '../schema';
import { cfg, set } from '../store';
import { cached } from '../store/cache';
import { canReview, clearReading, isOpen, openReading, reviewReading } from '../store/reading';
import { activeRolls, getRolls, deleteRoll, restoreRoll, updateRoll } from '../store/rolls';
import { userProfile, hasChosenName, setUserName } from '../store/userProfile';
import { parseTossToBinary } from '../utils/tosses';
import { getCard, linkToCard, titleCard } from '../composables/cards';
import { getSpread } from '../composables/spreads';
import { useHexagrams } from '../composables/hexagrams';
import Page from '../components/Page.vue';
import NamePromptModal from '../components/NamePromptModal.vue';
import Waiter from '../components/Waiter.vue';
import AppLink from '../components/AppLink.vue';
import Spinnable from '../components/Spinnable.vue';
import ComingSoon from '../components/ComingSoon.vue';
import Contenteditable from 'vue-contenteditable';
import IconBase from '../icons/IconBase.vue';
import IconSix from '../icons/IconSix.vue';
import IconSeven from '../icons/IconSeven.vue';
import IconEight from '../icons/IconEight.vue';
import IconNine from '../icons/IconNine.vue';
import IconSpellBook from '../icons/IconSpellBook.vue';
import { symbolize, lineIconByNumber } from '../utils';

const laterDatesFirst = (a: Roll, b: Roll): number => {
	const dateA = new Date(a.moment).getTime();
	const dateB = new Date(b.moment).getTime();
	return dateB - dateA;
};

const rollMomentToDate = (roll: Roll): string => {
	const date = new Date(roll.moment);
	return date.toDateString();
};

// how long a deleted entry can be brought back, in ms
const UNDO_TIME = 8000;

// once dismissed, don't ask again until the next page load
let promptDismissed = false;

export default defineComponent({
	name: 'JournalPage',
	components: {
		IconBase,
		IconSpellBook,
		NamePromptModal,
		Spinnable,
		IconSix,
		IconSeven,
		IconEight,
		IconNine,
		Page,
		Waiter,
		AppLink,
		ComingSoon,
		Contenteditable,
	},
	props: {
		loading: {
			type: Boolean,
			default: true,
		},
	},
	setup() {
		const {
			// getHexagramByOctal,
			getWenByBin,
			getEnglishNameByBin,
		} = useHexagrams();
		const rolls = ref<Roll[]>();

		// Load rolls when journal page shows
		watchEffect(() => {
			console.log('userProfile:', userProfile);
			getRolls();
			set('journaled', true);
		});

		watchEffect(() => (rolls.value = [...new Set(activeRolls.value.sort(laterDatesFirst))]));

		// let newcomers look around: only ask their name once they've cast a reading
		const showNamePrompt = ref(
			!hasChosenName() && !promptDismissed && activeRolls.value.length > 0
		);

		function handleNameSubmitted(name: string) {
			console.log('Name submitted:', name);
			showNamePrompt.value = false;
		}

		function handleModalClosed() {
			promptDismissed = true;
			showNamePrompt.value = false;
		}

		function saveName(name: string) {
			if (name && name.trim()) {
				setUserName(name);
			}
		}

		// the last entry deleted, for as long as it can be brought back
		const deleted = ref<{ roll: Roll; wasOpen: boolean }>();
		let undoTimer: number | undefined;

		function removeRoll(roll: Roll): void {
			// a reading left open on the Oracle would save itself again on the next visit
			const wasOpen = isOpen(roll);
			if (wasOpen) clearReading();

			deleteRoll(roll.id);
			deleted.value = { roll: { ...roll }, wasOpen };
			window.clearTimeout(undoTimer);
			undoTimer = window.setTimeout(() => (deleted.value = undefined), UNDO_TIME);
		}

		function undoRemove(): void {
			if (!deleted.value) return;
			const { roll, wasOpen } = deleted.value;
			restoreRoll(roll);
			// put it back on the Oracle too, unless something else has begun there
			if (wasOpen && !cached.step) openReading(roll);
			window.clearTimeout(undoTimer);
			deleted.value = undefined;
		}

		onUnmounted(() => window.clearTimeout(undoTimer));

		return {
			cfg,
			rolls,
			userProfile,
			showNamePrompt,
			symbolize,
			getCard,
			getSpread,
			linkToCard,
			titleCard,
			updateRoll,
			canReview,
			reviewReading,
			deleted,
			removeRoll,
			undoRemove,
			handleNameSubmitted,
			handleModalClosed,
			saveName,
			getWenByBin,
			lineIconByNumber,
			rollMomentToDate,
			parseTossToBinary,
			getEnglishNameByBin,
		};
	},
});
</script>

<style lang="postcss" scoped>
.page.journal {
	background-color: var(--silk);
}

h1.head,
.username {
	line-height: var(--leading);
	margin-bottom: 1rem;
}

.username {
	--font-mono: 0.5;
	--font-casual: 0.75;
	--font-weight: 367;
	position: relative;
	display: inline;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	min-width: 4rem;
	margin-left: 0.25em;
	padding: 0.0618em 0.309em;
	border: 2px solid var(--glow);
	color: var(--ink);
	background: var(--paper);
	font-size: 1em;
	font-family: var(--text);
	border-radius: var(--bevel);
	transition-property: outline, border-color, background-color, color;
	transition-duration: var(--beat);
	transition-timing-function: var(--ease-out-circ);
}

a.review {
	color: var(--link);
	text-decoration-thickness: 1px;
	text-underline-offset: 0.2em;

	&:hover {
		color: var(--flair);
	}
}

ol.draw {
	margin: 0;
	padding: 0;
	list-style: none;

	li {
		margin: 0 0 0.5em;
		padding: 0;
		line-height: 1.2;
		text-align: center;
	}

	.position {
		display: block;
	}

	.btn {
		margin: 0;
	}
}

button.close {
	appearance: none;
	border: 0;
	background: none;
	color: inherit;
	font: inherit;
	line-height: inherit;
}

.undo {
	position: fixed;
	bottom: var(--lead);
	left: 0;
	right: 0;
	z-index: 1000;
	display: flex;
	justify-content: center;
	pointer-events: none;
}

.undo-toast {
	display: flex;
	align-items: center;
	padding: var(--pad-25) var(--pad-50) var(--pad-25) var(--pad1);
	color: var(--ink);
	background: var(--ground);
	border-radius: var(--bevel);
	box-shadow: var(--inglow);
	pointer-events: auto;

	.btn {
		margin: 0 0 0 var(--pad-50);
	}
}
</style>
