<script>
	/**
	 * Batang bertumpuk SVG. data: [{ label, parts: { key: number } }], series: [{ key, label, color }]
	 */
	/** @type {{ data: { label: string, parts: Record<string, number> }[], series: { key: string, label: string, color: string }[], ariaLabel: string, unit?: string, height?: number }} */
	let { data, series, ariaLabel, unit = '', height = 220 } = $props();
	const W = 560;
	const pad = { t: 14, r: 8, b: 26, l: 44 };
	const innerW = W - pad.l - pad.r;
	const innerH = $derived(height - pad.t - pad.b);
	const totals = $derived(data.map((d) => series.reduce((s, k) => s + (d.parts[k.key] ?? 0), 0)));
	const max = $derived.by(() => {
		const m = Math.max(1, ...totals);
		const mag = 10 ** Math.floor(Math.log10(m));
		return Math.ceil((m * 1.08) / mag) * mag;
	});
	const slot = $derived(innerW / data.length);
	const bw = $derived(Math.min(46, slot * 0.64));
	let hover = $state(/** @type {number | null} */ (null));
	const fmt = (/** @type {number} */ v) => new Intl.NumberFormat('id-ID').format(Math.round(v));
</script>

<div>
	<svg viewBox="0 0 {W} {height}" class="h-auto w-full select-none" role="img" aria-label={ariaLabel}>
		{#each [0, 0.5, 1] as f (f)}
			<line x1={pad.l} x2={W - pad.r} y1={pad.t + innerH * (1 - f)} y2={pad.t + innerH * (1 - f)} stroke="var(--line)" stroke-dasharray={f === 0 ? '' : '3 4'} />
			<text x={pad.l - 8} y={pad.t + innerH * (1 - f)} dy="0.32em" text-anchor="end" class="fill-muted tnum" font-size="11">{fmt(max * f)}</text>
		{/each}
		{#each data as d, i (i)}
			{@const bx = pad.l + slot * i + (slot - bw) / 2}
			<g role="presentation" onpointerenter={() => (hover = i)} onpointerleave={() => (hover = null)}>
				<rect x={pad.l + slot * i} y={pad.t} width={slot} height={innerH} fill="transparent" />
				{#each series as s, si (s.key)}
					{@const before = series.slice(0, si).reduce((a, k) => a + (d.parts[k.key] ?? 0), 0)}
					{@const h = ((d.parts[s.key] ?? 0) / max) * innerH}
					{#if h > 0}
						<rect x={bx} y={pad.t + innerH - ((before / max) * innerH + h)} width={bw} height={h} fill={s.color} stroke="var(--page)" stroke-width="1" opacity={hover == null || hover === i ? 1 : 0.5} />
					{/if}
				{/each}
				{#if hover === i}
					<text x={bx + bw / 2} y={pad.t + innerH - (totals[i] / max) * innerH - 6} text-anchor="middle" class="fill-fg tnum" font-size="12" font-weight="700">{fmt(totals[i])}</text>
				{/if}
				<text x={bx + bw / 2} y={height - 8} text-anchor="middle" class="fill-muted" font-size="11.5">{d.label}</text>
			</g>
		{/each}
	</svg>
	<ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
		{#each series as s (s.key)}
			<li class="flex items-center gap-1.5"><span class="size-2.5 border border-fg/40" style="background:{s.color}"></span>{s.label}</li>
		{/each}
		{#if unit}<li class="ml-auto text-muted">{unit}</li>{/if}
	</ul>
</div>
