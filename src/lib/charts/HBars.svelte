<script>
	/** Bar horizontal peringkat. items: [{ label, value, color? }] */
	/** @type {{ items: { label: string, value: number, color?: string }[], ariaLabel: string, format?: (v: number) => string }} */
	let { items, ariaLabel, format = (v) => String(v) } = $props();
	const max = $derived(Math.max(1, ...items.map((i) => i.value)));
</script>

<ul class="grid grid-cols-1 gap-2.5" role="img" aria-label={ariaLabel}>
	{#each items as it (it.label)}
		<li class="grid grid-cols-[minmax(5.5rem,9rem)_1fr_auto] items-center gap-3 text-sm">
			<span class="truncate">{it.label}</span>
			<span class="h-3.5 border border-line bg-surface-2"><span class="block h-full" style="width:{(it.value / max) * 100}%; background:{it.color ?? 'var(--ink-y)'}"></span></span>
			<span class="tnum min-w-8 text-right font-semibold">{format(it.value)}</span>
		</li>
	{/each}
</ul>
