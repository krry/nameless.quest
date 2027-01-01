<template lang="pug">
g(fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round")
	rect(x="17" y="21" width="40" height="64" rx="5" transform="rotate(-12 37 53)")
	rect.front(x="42" y="19" width="40" height="64" rx="5" transform="rotate(8 62 51)")
	path(d="M62 37 L67 49 L79 51 L67 54 L62 66 L57 54 L45 51 L57 49 Z" transform="rotate(8 62 51) translate(12.4 10.2) scale(0.8)")
</template>

<script lang="ts">
export default { name: 'IconCards' };
</script>

<style lang="postcss" scoped>
/* hides the part of the card behind it */
.front {
	fill: var(--brand);
	transition: fill var(--beat);
}
</style>
