<template lang="pug">
Page.config.col
	Spinnable.mrg.mrg2.t
		IconBase(viewBox="0 0 1000 1250" size="128" iconColor="var(--ink)")
			IconCauldron
	h1.font.x3l Configure the Oracle
	p.font.lg.alcenter Arrange the altar, hone the ritual
	nav.flex.string(aria-label="Settings")
		router-link.btn.naked.skinny(v-for="group in groups" :key="group.id" :to="{ hash: '#' + group.id }") {{ group.name }}
	section#the-changes
		h2.font.xl The Changes
		.setting
			h4.font.md.thicc Theme
			ThemePicker(label="Theme for the Changes" :themes="THEMES" :chosen="activeTheme" @choose="setTheme")
		.setting
			ToggleSwitch(
				label="Translation"
				dis="Wilhelm"
				dat="Manpo"
				v-model:checked="manpo"
				tabindex="0"
				)
			h5.alleft.font.mrg.t.mrg1.ib
				span(v-if="manpo")
					| Supreme. Successful. Favorable. Steadfast. From&nbsp;
					AppLink._blank(to="https://askyi.app") The Ask Yi I Ching
				span(v-else) The Creative works sublime success, furthering through perseverance.
		.setting(v-if="!manpo")
			ToggleSwitch(
				label="Text Format"
				dis="Genderless"
				dat="Genderful"
				v-model:checked="gendy"
				tabindex="0"
				)
			h5.alleft.font.mrg.t.mrg1.ib
				span(v-if="gendy") Thus the superior man encourages people to approach him by his readiness to receive them.
				span(v-else) Thus the superior one encourages people to approach them by their readiness to receive them.
		.setting
			ToggleSwitch(
				label="Default Order"
				dis="Octal"
				dat="King Wen"
				v-model:checked="wenny"
				tabindex="0"
				)
		.setting
			ToggleSwitch(
				label="Cards begin showing"
				v-model:checked="texty"
				tabindex="0"
				dis="Glyphs"
				dat="Text"
			)
			transition.pad.pads.y(name="slide-fade" mode="out-in" appear)
				.right(v-if="texty")
					router-link(to="/changes/62")
						h4 Preponderance of the Small
					HanziChar.pad.pad1.x(char="小" reveal size="md" pinyin="xiǎo")
					HanziChar.pad.pad1.x(char="過" reveal size="md" pinyin="guò")
				.glyphs.right(v-else)
					LineGlyph(glyph="䷽" size="x4l")
		.setting
			ToggleSwitch(
				label="Line orientation"
				v-model:checked="turny"
				tabindex="0"
				dis="Horizontal"
				dat="Vertical"
			)
			.example
				LineGlyph(
					trigram
					inline
					glyph="☵"
					size="x4l")
				LineGlyph(
					inline
					glyph="䷂"
					size="x4l")
				LineGlyph(
					trigram
					inline
					glyph="☳"
					size="x4l")
		.setting
			ToggleSwitch(
				label="Pinyin begins"
				v-model:checked="pinny"
				tabindex="0"
				dis="Hidden"
				dat="Visible"
			)
			.flex.font.mid.string.font.center.pad.pad1.y
				HanziChar(
					char="易"
					pinyin="Yì"
					size="lg"
					place="over"
					reveal
					)
				HanziChar(
					char="經"
					pinyin="Jīng"
					size="lg"
					place="over"
					reveal
					)
		.setting
			ToggleSwitch(
				label="Bagua Doors"
				dis="Open"
				dat="Closed"
				v-model:checked="baguy"
				tabindex="0"
				)
			ChangeNode.example.mrg.mrg-auto.x
	section#the-cards
		h2.font.xl The Cards
		.setting
			DeckPicker
		.setting
			h4.font.md.thicc Theme
			ThemePicker(label="Theme for the cards" :themes="CARD_THEMES" :chosen="cardTheme(deck.id)" @choose="setCardTheme")
	section#the-room
		h2.font.xl The Room
		.setting
			ToggleSwitch(
				label="Spin Dimensions"
				dis="One"
				dat="Three"
				v-model:checked="threedy"
				tabindex="0"
				)
			Spinnable
				IconBase(viewBox="-1163 1657.697 56.693 56.693" size="64" iconColor="var(--ink)")
					IconOctocat
		.setting
			ToggleSwitch(
				label="Show hotkey hints"
				v-model:checked="navvy"
				tabindex="0"
				dis="No, thanks"
				dat="Yes, please"
			)
			transition.over(name="slide-fade")
				h5.example.pad.pads.y(v-if="navvy")
					| You can&nbsp;
					kbd tab
					|  among the switches.
	//- AppLink.btn(to="https://ko-fi.com/kerryourself") Gift our baby some diapers 🐻
</template>
<script lang="ts">
import { defineComponent, reactive, toRefs, watchEffect } from 'vue';
import { CARD_THEMES, THEMES } from '../constants';
import { deck } from '../composables/cards';
import { cfg, set } from '../store';
import { activeTheme, cardTheme, setCardTheme, setTheme } from '../store/theme';
import Page from '../components/Page.vue';
import AppLink from '../components/AppLink.vue';
import ComingSoon from '../components/ComingSoon.vue';
import IconBase from '../icons/IconBase.vue';
import Spinnable from '../components/Spinnable.vue';
import IconOctocat from '../icons/IconOctocat.vue';
import IconCauldron from '../icons/IconCauldron.vue';
import ToggleSwitch from '../components/ToggleSwitch.vue';
import DeckPicker from '../components/DeckPicker.vue';
import ThemePicker from '../components/ThemePicker.vue';
import ChangeNode from '../components/ChangeNode.vue';
import HanziChar from '../components/HanziChar.vue';
import LineGlyph from '../components/LineGlyph.vue';
import HexaCard from '../components/HexaCard.vue';

export default defineComponent({
	name: 'ConfigPage',
	components: {
		Page,
		AppLink,
		ComingSoon,
		ToggleSwitch,
		IconBase,
		Spinnable,
		IconOctocat,
		IconCauldron,
		DeckPicker,
		ThemePicker,
		ChangeNode,
		HanziChar,
		LineGlyph,
		HexaCard,
	},
	setup() {
		const rx = reactive({
			pinny: cfg.pinny,
			texty: cfg.texty,
			turny: cfg.turny,
			navvy: cfg.navvy,
			wenny: cfg.wenny,
			gendy: cfg.gendy,
			manpo: cfg.manpo,
			baguy: cfg.baguy,
			threedy: cfg.threedy,
		});

		watchEffect(() => {
			set('pinny', rx.pinny);
			set('texty', rx.texty);
			set('turny', rx.turny);
			set('navvy', rx.navvy);
			set('wenny', rx.wenny);
			set('gendy', rx.gendy);
			set('manpo', rx.manpo);
			set('baguy', rx.baguy);
			set('threedy', rx.threedy);
		});

		return {
			...toRefs(rx),
			CARD_THEMES,
			THEMES,
			activeTheme,
			cardTheme,
			deck,
			setCardTheme,
			setTheme,
			groups: [
				{ id: 'the-changes', name: 'Changes' },
				{ id: 'the-cards', name: 'Cards' },
				{ id: 'the-room', name: 'Room' },
			],
		};
	},
});
</script>

<style lang="postcss" scoped>
.page section {
	width: 100%;
	max-width: 36rem;
	margin: 1.5rem auto 0;
	padding: 1.5rem 0 0;
	border: 0;
	border-top: 2px solid var(--glow);
	border-radius: 0;
}

/* clear of the page's rounded corners */
.page section:last-of-type {
	margin-bottom: 8vw;
}

.page section h2 {
	margin: 0 0 0.5rem;
	text-align: left;
}

/* its name on the left, its switch on the right, and a sample underneath */
.setting {
	display: grid;
	grid-template-columns: 1fr auto;
	align-items: center;
	gap: 0.25rem 1rem;
	margin: 0;
	padding: 0.75rem 0;

	& + .setting {
		border-top: 1px solid var(--pencil);
	}

	@media (max-width: 36rem) {
		grid-template-columns: 1fr;
	}
}

.setting > :deep(h4) {
	margin: 0;
	text-align: left;
}

.setting > :deep(*) {
	min-width: 0;
}

.setting > :deep(:nth-child(n + 3)),
.setting > .decks,
.setting > .theme-picker {
	grid-column: 1 / -1;
	margin-top: 0.25rem;
	margin-bottom: 0;
	padding-top: 0;
	padding-bottom: 0;
}

.setting > .btn {
	justify-self: start;
	margin: 0;
}

input[type='radio'] + label,
label + label {
	margin-right: 0.5rem;
}

label + input {
	margin-left: 0.5rem;
}

.turner {
	display: inline-block;
}

.turned {
	transform: rotate(-90deg);
}

.example {
	min-width: 9rem;
	margin-top: 1rem;
	position: relative !important;
}
</style>
<style lang="postcss">
.config .page {
	/* background-color: var(--pencil); */
	min-width: min(24rem, 100%);
}
</style>
