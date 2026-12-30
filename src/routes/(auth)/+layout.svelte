<script>
	/** Auth: satu kolom sempit bertipografi besar, tanpa panel ilustrasi. Tampilan saja, tanpa backend. */
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ThemeToggle from '$lib/layout/ThemeToggle.svelte';
	import LangToggle from '$lib/layout/LangToggle.svelte';
	import Logo from '$lib/layout/Logo.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let { children } = $props();
</script>

<div class="flex min-h-dvh flex-col bg-page">
	<div class="colorbar"></div>
	<header class="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
		<a href={link('/')} class="inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline">
			<ArrowLeft class="size-4" aria-hidden="true" />
			<span class="hidden sm:inline">{t('auth.back')}</span>
			<span class="sm:hidden">{t('nav.website')}</span>
		</a>
		<div class="flex items-center gap-1">
			<LangToggle class="px-2" />
			<ThemeToggle />
		</div>
	</header>
	<main id="main" class="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 pt-6 pb-16 sm:px-8">
		<div class="w-full max-w-md">
			<Logo class="mb-10" />
			{@render children()}
		</div>
	</main>
	<p class="mx-auto w-full max-w-5xl px-4 pb-6 text-xs text-muted sm:px-8">{t('auth.demoNote')}</p>
</div>
