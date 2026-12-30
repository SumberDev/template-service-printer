<script>
	/** Cincin progres. <Gauge value={3} max={5} label="3/5" ariaLabel="..." /> */
	/** @type {{ value: number, max: number, label: string, sub?: string, ariaLabel: string, size?: number, color?: string }} */
	let { value, max, label, sub = '', ariaLabel, size = 132, color = 'var(--ink-y)' } = $props();
	const r = 52;
	const c = 2 * Math.PI * r;
</script>

<figure class="m-0 flex items-center gap-4">
	<svg viewBox="0 0 132 132" width={size} height={size} role="img" aria-label={ariaLabel} class="shrink-0">
		<circle cx="66" cy="66" r={r} fill="none" stroke="var(--surface-2)" stroke-width="16" />
		<circle cx="66" cy="66" r={r} fill="none" stroke={color} stroke-width="16" stroke-dasharray="{(c * value) / max} {c}" transform="rotate(-90 66 66)" />
		<text x="66" y="68" text-anchor="middle" class="fill-fg tnum font-display" font-size="30" font-weight="600">{label}</text>
		{#if sub}<text x="66" y="88" text-anchor="middle" class="fill-muted" font-size="11">{sub}</text>{/if}
	</svg>
</figure>
