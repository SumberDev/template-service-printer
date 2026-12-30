<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { theme } from '$lib/stores/theme.svelte.js';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { i18n } from '$lib/i18n/index.svelte.js';
	import literata from '@fontsource-variable/literata/files/literata-latin-wght-normal.woff2?url';
	import albert from '@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2?url';
	import Toaster from '$lib/components/Toaster.svelte';

	let { children } = $props();

	onMount(() => {
		theme.init();
		ui.init();
		i18n.init();
	});
</script>

<svelte:head>
	<meta name="theme-color" content="#e6b422" />
	<link rel="preload" as="font" type="font/woff2" href={literata} crossorigin="anonymous" />
	<link rel="preload" as="font" type="font/woff2" href={albert} crossorigin="anonymous" />
</svelte:head>

{@render children()}
<Toaster />
