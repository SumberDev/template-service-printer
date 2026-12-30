<script>
	/** Donat + legenda. data: [{ label, value, color }] */
	/** @type {{ data: { label: string, value: number, color: string }[], center?: string, ariaLabel: string, size?: number }} */
	let { data, center = '', ariaLabel, size = 124 } = $props();
	const total = $derived(data.reduce((s, d) => s + d.value, 0));
	const r = 44;
	const c = 2 * Math.PI * r;
	const arcs = $derived.by(() => {
		let acc = 0;
		return data.map((d) => {
			const len = (d.value / total) * c;
			const a = { ...d, len, off: -acc };
			acc += len;
			return a;
		});
	});
</script>

<div class="flex flex-wrap items-center gap-x-5 gap-y-3">
	<svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={ariaLabel} class="shrink-0">
		<g transform="rotate(-90 60 60)">
			{#each arcs as a (a.label)}
				<circle cx="60" cy="60" {r} fill="none" stroke={a.color} stroke-width="20" stroke-dasharray="{Math.max(0, a.len - 1.5)} {c}" stroke-dashoffset={a.off} />
			{/each}
		</g>
		{#if center}<text x="60" y="65" text-anchor="middle" class="fill-fg tnum font-display" font-size="17" font-weight="600">{center}</text>{/if}
	</svg>
	<ul class="grid min-w-0 flex-1 grid-cols-1 gap-1.5 text-sm">
		{#each data as d (d.label)}
			<li class="flex items-center gap-2"><span class="size-3 shrink-0 border border-fg/40" style="background:{d.color}"></span><span class="min-w-0 flex-1 truncate">{d.label}</span><span class="tnum font-semibold">{Math.round((d.value / total) * 100)}%</span></li>
		{/each}
	</ul>
</div>
