<template lang="pug">
    .modal-overlay(
        v-if="isVisible"
        @click.self="handleBackdropClick"
    )
        .modal-content.rel
            .close.abs.t.r(@click="close") ⓧ
            h1.head.xl What is your name?
            p.subtitle
                | Welcome to the Journal.
                | Let's start by learning who you are.
            .form-group
                input.input.lg(
                    v-model="inputName"
                    type="text"
                    placeholder="Your name..."
                    ref="inputRef"
                    @keyup.enter.exact="handleSubmit"
                )
            .form-group
                input.input.lg(
                    v-model="inputSecret"
                    type="password"
                    placeholder="Secret phrase (optional)"
                    aria-describedby="secret-hint"
                    @keyup.enter.exact="handleSubmit"
                )
                p#secret-hint.hint Reopens your journal after signing out, in this browser only.
            .button-group.flex.row.mid
                button.btn.lg.outline(@click="close") Cancel
                button.btn.lg(
                    @click="handleSubmit"
                    :disabled="!inputName.trim()"
                ) Continue
</template>

<script lang="ts">
import { defineComponent, ref, onMounted, watch } from 'vue';
import { adoptRolls } from '../store/rolls';
import { userProfile, setUserName, loginWithSecret } from '../store/userProfile';

export default defineComponent({
	name: 'NamePromptModal',
	props: {
		isVisible: {
			type: Boolean,
			required: true,
		},
	},
	emits: {
		'name-submitted': (name: string) => typeof name === 'string',
		'modal-closed': () => true,
	},
	setup(props, { emit }) {
		const inputName = ref('');
		const inputSecret = ref('');
		const inputRef = ref<HTMLInputElement | null>(null);

		// focus the name whenever the modal becomes visible
		watch(
			() => props.isVisible,
			visible => {
				if (visible) inputRef.value?.focus();
			},
			{ flush: 'post' }
		);
		onMounted(() => inputRef.value?.focus());

		const handleSubmit = async () => {
			const name = inputName.value.trim();
			const secret = inputSecret.value.trim();

			if (name) {
				if (secret) {
					const guestUid = userProfile.uid;
					await loginWithSecret(name, secret);
					await adoptRolls(guestUid);
				} else {
					setUserName(name);
				}
				emit('name-submitted', name);
				inputName.value = '';
				inputSecret.value = '';
			}
		};

		const close = () => {
			emit('modal-closed');
		};

		const handleBackdropClick = () => {
			// Don't close on backdrop click for this critical modal
		};

		return {
			inputName,
			inputSecret,
			inputRef,
			handleSubmit,
			close,
			handleBackdropClick,
		};
	},
});
</script>

<style lang="postcss" scoped>
.modal-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 0, 0, 0.5);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 9999;
}

.modal-content {
	background-color: var(--paper);
	border-radius: 12px;
	padding: 2rem;
	max-width: 400px;
	width: 90%;
	box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.close {
	cursor: pointer;
	font-size: 1.5rem;
	color: var(--ink);
	opacity: 0.5;
	transition: opacity 0.2s;
	padding: 0.5rem;

	&:hover {
		opacity: 1;
	}
}

.subtitle {
	margin: 1rem 0 1.5rem;
	color: var(--ink);
	opacity: 0.7;
}

.form-group {
	margin-bottom: 1.5rem;
}

.form-group .hint {
	margin: 0.5rem 0 0;
	font-size: 0.875rem;
	line-height: 1.4;
	color: var(--ink);
	opacity: 0.7;
}

.input {
	width: 100%;
	padding: 0.75rem;
	border: 2px solid var(--ink);
	border-radius: 6px;
	font-size: 1rem;
	font-family: inherit;
	color: var(--ink);
	background-color: var(--sky);

	&:focus {
		outline: none;
		border-color: var(--ink);
		box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.1);
	}

	&::placeholder {
		color: var(--ink);
		opacity: 0.5;
	}
}

.button-group {
	gap: 0.75rem;

	button {
		flex: 1;

		&:disabled {
			opacity: 0.5;
			cursor: not-allowed;
		}
	}
}
</style>
