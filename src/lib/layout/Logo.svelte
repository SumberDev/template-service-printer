<script>
	/** Logo Printer Waras: tanda registrasi dalam kotak kunyit + nama usaha. */
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	/** @type {{ href?: string, compact?: boolean, tone?: 'auto'|'side'|'blk', class?: string }} */
	let { href = link('/'), compact = false, tone = 'auto', class: klass = '' } = $props();
</script>

<a {href} class="flex min-w-0 items-center gap-2 {tone === 'side' ? 'text-on-side' : tone === 'blk' ? 'text-on-blk' : 'text-fg'} {klass}">
	<span class="grid size-8 shrink-0 sm:size-9 place-items-center border-2 border-[var(--shadow-ink)] bg-primary text-primary-fg">
		<svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
			<circle cx="12" cy="12" r="5.5" />
			<path d="M12 2.5v19M2.5 12h19" />
		</svg>
	</span>
	<span class="font-display truncate text-base sm:text-[1.12rem] leading-none font-semibold tracking-tight {compact ? 'sr-only' : ''}">{t('brand.name')}</span>
</a>
