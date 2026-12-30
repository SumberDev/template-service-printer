<script>
	/**
	 * Sidebar warna brand. Desktop: bisa diciutkan. Mobile/tablet (< 1024px): drawer.
	 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
	 */
	import { page } from '$app/state';
	import X from '@lucide/svelte/icons/x';
	import ExternalLink from '@lucide/svelte/icons/external-link';
	import Logo from './Logo.svelte';
	import { NAV } from '$lib/config/nav.js';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link, stripBase } from '$lib/utils/paths.js';

	const current = $derived(stripBase(page.url.pathname));
	/** @param {string} href */
	const isActive = (href) => (href === '/dashboard' ? current === href : current === href || current.startsWith(`${href}/`));
</script>

{#if ui.mobileOpen && !ui.desktop}
	<button type="button" class="fixed inset-0 z-40 bg-black/55 lg:hidden" aria-label={t('a11y.closeMenu')} onclick={() => ui.closeMobile()}></button>
{/if}

<aside
	id="app-sidebar"
	data-testid="sidebar"
	data-state={ui.sidebarState}
	inert={!ui.desktop && !ui.mobileOpen}
	aria-label={t('a11y.sidebar')}
	class="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r-2 border-[var(--shadow-ink)] bg-side text-on-side transition-[translate,width] duration-200 ease-out
		{ui.mobileOpen ? 'translate-x-0' : '-translate-x-full'}
		lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-64 lg:translate-x-0 lg:sidebar-collapsed:w-[4.75rem]"
>
	<div class="flex h-16 shrink-0 items-center justify-between gap-2 border-b-2 border-on-side/30 px-4 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
		<Logo href={link('/dashboard')} tone="side" class="lg:sidebar-collapsed:[&>span:last-child]:sr-only" />
		<button type="button" class="grid size-11 place-items-center hover:bg-on-side/10 lg:hidden" aria-label={t('a11y.closeMenu')} onclick={() => ui.closeMobile()}>
			<X class="size-5" aria-hidden="true" />
		</button>
	</div>

	<nav class="flex-1 overflow-y-auto px-3 py-5" aria-label={t('a11y.mainNav')}>
		<ul class="grid grid-cols-1 gap-1.5">
			{#each NAV as item (item.href)}
				{@const active = isActive(item.href)}
				<li>
					<a
						href={link(item.href)}
						title={t(item.label)}
						aria-current={active ? 'page' : undefined}
						class="relative flex min-h-12 items-center gap-3 px-3 transition lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0
							{active ? 'bg-on-side text-side' : 'hover:bg-on-side/10'}"
					>
						{#if active}
							<svg viewBox="0 0 24 24" class="size-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="6.5" /><circle cx="12" cy="12" r="2" fill="currentColor" /><path d="M12 2v6M12 16v6M2 12h6M16 12h6" /></svg>
						{:else}
							<item.icon class="size-5 shrink-0" aria-hidden="true" />
						{/if}
						<span class="font-display min-w-0 flex-1 truncate text-[1.12rem] leading-tight font-semibold lg:sidebar-collapsed:sr-only">{t(item.label)}</span>
						{#if item.badge}
							<span class="tnum border border-current px-1.5 text-xs font-bold lg:sidebar-collapsed:hidden">{item.badge}</span>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	</nav>

	<div class="shrink-0 border-t-2 border-on-side/30 p-3 lg:sidebar-collapsed:px-0">
		<a href={link('/')} class="flex min-h-11 items-center gap-3 px-3 text-sm font-medium hover:bg-on-side/10 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0" title={t('nav.website')}>
			<ExternalLink class="size-[18px] shrink-0" aria-hidden="true" />
			<span class="lg:sidebar-collapsed:sr-only">{t('nav.website')}</span>
		</a>
	</div>
</aside>
