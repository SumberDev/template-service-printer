<script>
	/** <Badge tone="success">{t('action.save')}</Badge> */
	/** @type {{ tone?: 'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info', dot?: boolean, class?: string, children?: import('svelte').Snippet }} */
	let { tone = 'neutral', dot = true, class: klass = '', children } = $props();

	const marks = {
		neutral: 'var(--muted)',
		primary: 'var(--ink-y)',
		accent: 'var(--accent)',
		success: 'var(--ok)',
		warning: 'var(--warn)',
		danger: 'var(--bad)',
		info: 'var(--ink-c)'
	};
</script>

<span
	class="inline-flex items-center gap-1.5 rounded-[2px] border border-line bg-surface-2 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-fg {klass}"
>
	{#if dot}<span class="size-2 shrink-0" style="background:{marks[tone]}" aria-hidden="true"></span>{/if}
	{@render children?.()}
</span>
