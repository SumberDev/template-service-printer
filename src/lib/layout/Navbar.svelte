<script>
	/** Topbar panel. data-testid="sidebar-toggle" WAJIB dipertahankan (dipakai QA). */
	import Menu from '@lucide/svelte/icons/menu';
	import PanelLeftClose from '@lucide/svelte/icons/panel-left-close';
	import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
	import Breadcrumb from './Breadcrumb.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import LangToggle from './LangToggle.svelte';
	import { ui } from '$lib/stores/ui.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';
	import { initials } from '$lib/utils/format.js';

	const userName = 'Wiryo Hadi';
</script>

<header class="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-1 border-b-2 border-[var(--shadow-ink)] bg-page px-2 sm:gap-2 sm:px-5 lg:px-6">
	<button
		type="button"
		data-testid="sidebar-toggle"
		class="grid size-11 shrink-0 place-items-center text-fg hover:bg-surface-2"
		aria-controls="app-sidebar"
		aria-expanded={ui.desktop ? !ui.collapsed : ui.mobileOpen}
		aria-label={t('a11y.toggleSidebar')}
		onclick={() => ui.toggleSidebar()}
	>
		<Menu class="size-5 lg:hidden" aria-hidden="true" />
		<PanelLeftClose class="hidden size-5 lg:block lg:sidebar-collapsed:hidden" aria-hidden="true" />
		<PanelLeftOpen class="hidden size-5 lg:sidebar-collapsed:block" aria-hidden="true" />
	</button>

	<Breadcrumb class="flex-1" />

	<LangToggle class="px-2" />
	<ThemeToggle />
	<a href={link('/login')} class="ml-1 flex min-h-11 items-center gap-2 border-l-2 border-line pl-3 text-sm font-semibold hover:underline" title={t('navbar.logout')}>
		<span class="grid size-8 shrink-0 place-items-center bg-primary text-xs font-bold text-primary-fg" aria-hidden="true">{initials(userName)}</span>
		<span class="hidden sm:inline">{t('navbar.logout')}</span>
		<span class="sr-only sm:hidden">{t('navbar.logout')}</span>
	</a>
</header>
