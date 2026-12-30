<script>
	/** Garis kecil (sparkline). */
	/** @type {{ data: number[], color?: string, width?: number, height?: number }} */
	let { data, color = 'var(--fg)', width = 84, height = 26 } = $props();
	const min = $derived(Math.min(...data));
	const max = $derived(Math.max(...data));
	const pts = $derived(
		data.map((v, i) => `${(i / (data.length - 1)) * (width - 4) + 2},${height - 3 - ((v - min) / Math.max(1, max - min)) * (height - 6)}`).join(' ')
	);
</script>

<svg viewBox="0 0 {width} {height}" {width} {height} aria-hidden="true" class="shrink-0">
	<polyline points={pts} fill="none" stroke={color} stroke-width="2" stroke-linejoin="round" />
</svg>
