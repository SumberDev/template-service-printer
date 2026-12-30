<script>
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';
	import Logo from '$lib/layout/Logo.svelte';
	import ThemeToggle from '$lib/layout/ThemeToggle.svelte';
	import LangToggle from '$lib/layout/LangToggle.svelte';
	import Button from '$lib/components/Button.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	/** @type {{ onorder: () => void }} */
	let { onorder } = $props();
	let open = $state(false);
	const links = [
		['#layanan', 'landing.nav.layanan'],
		['#tarif', 'landing.nav.tarif'],
		['#bengkel', 'landing.nav.bengkel'],
		['#ulasan', 'landing.nav.ulasan'],
		['#faq', 'landing.nav.faq'],
		['#lokasi', 'landing.nav.lokasi']
	];
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<header class="sticky top-0 z-40 border-b-2 border-[var(--shadow-ink)] bg-panel text-on-panel">
	<div class="mx-auto flex h-16 max-w-[1240px] items-center gap-1 px-3 sm:gap-2 sm:px-6 lg:px-8">
		<Logo class="mr-auto lg:mr-6" />
		<nav class="hidden items-center gap-0.5 lg:flex" aria-label={t('a11y.sitenav')}>
			{#each links as [href, key] (href)}
				<a {href} class="inline-flex h-11 items-center px-3 text-[0.95rem] font-medium hover:underline hover:decoration-2 hover:underline-offset-4">{t(key)}</a>
			{/each}
		</nav>
		<a href={link('/login')} class="mr-1 ml-auto hidden h-11 items-center text-sm text-muted underline-offset-4 hover:text-fg hover:underline xl:inline-flex">{t('landing.nav.staff')}</a>
		<LangToggle class="px-2" />
		<ThemeToggle />
		<Button size="md" class="px-3 sm:px-5" onclick={onorder}><span class="sm:hidden">{t('landing.nav.orderShort')}</span><span class="hidden sm:inline">{t('landing.nav.order')}</span></Button>
		<button
			type="button"
			class="grid size-10 shrink-0 place-items-center text-fg hover:bg-surface-2 sm:size-11 lg:hidden"
			aria-expanded={open}
			aria-controls="site-menu"
			aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
			onclick={() => (open = !open)}
		>
			{#if open}<X class="size-5" aria-hidden="true" />{:else}<Menu class="size-5" aria-hidden="true" />{/if}
		</button>
	</div>
	<div class="colorbar"></div>
	{#if open}
		<nav id="site-menu" class="absolute inset-x-0 top-full border-b-2 border-[var(--shadow-ink)] bg-panel lg:hidden" aria-label={t('a11y.sitenav')}>
			<ul class="mx-auto grid max-w-[1240px] grid-cols-2 px-3 py-2 sm:px-6">
				{#each links as [href, key] (href)}
					<li><a {href} class="flex h-12 items-center font-medium" onclick={() => (open = false)}>{t(key)}</a></li>
				{/each}
				<li><a href={link('/login')} class="flex h-12 items-center text-sm text-muted" onclick={() => (open = false)}>{t('landing.nav.staff')}</a></li>
			</ul>
		</nav>
	{/if}
</header>
