<script>
	/** Satu batang bersegmen + legenda. segments: [{ label, value, color }] */
	/** @type {{ segments: { label: string, value: number, color: string }[], ariaLabel: string }} */
	let { segments, ariaLabel } = $props();
	const total = $derived(segments.reduce((s, x) => s + x.value, 0) || 1);
</script>

<div>
	<div class="flex h-5 w-full border border-fg/50" role="img" aria-label={ariaLabel}>
		{#each segments as s (s.label)}
			<span class="block h-full border-r border-page last:border-r-0" style="width:{(s.value / total) * 100}%; background:{s.color}"></span>
		{/each}
	</div>
	<ul class="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
		{#each segments as s (s.label)}
			<li class="flex items-center gap-1.5"><span class="size-2.5 shrink-0 border border-fg/40" style="background:{s.color}"></span><span class="min-w-0 flex-1 truncate">{s.label}</span><span class="tnum font-semibold">{s.value}</span></li>
		{/each}
	</ul>
</div>
