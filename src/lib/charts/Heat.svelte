<script>
	/** Heatmap hari x jam. matrix[hari][jam] */
	/** @type {{ matrix: number[][], rowLabels: string[], startHour?: number, ariaLabel: string }} */
	let { matrix, rowLabels, startHour = 8, ariaLabel } = $props();
	const max = $derived(Math.max(1, ...matrix.flat()));
	const cols = $derived(matrix[0]?.length ?? 0);
</script>

<svg viewBox="0 0 {34 + cols * 22} {matrix.length * 20 + 20}" class="h-auto w-full" role="img" aria-label={ariaLabel}>
	{#each matrix as row, r (r)}
		<text x="0" y={r * 20 + 14} font-size="10.5" class="fill-muted">{rowLabels[r]}</text>
		{#each row as v, c (c)}
			<rect x={32 + c * 22} y={r * 20 + 2} width="20" height="17" fill="var(--ink-m)" opacity={0.08 + (v / max) * 0.92}><title>{v}</title></rect>
		{/each}
	{/each}
	{#each Array.from({ length: cols }, (_, i) => i) as c (c)}
		{#if c % 2 === 0}<text x={32 + c * 22 + 10} y={matrix.length * 20 + 14} text-anchor="middle" font-size="10" class="fill-muted tnum">{startHour + c}</text>{/if}
	{/each}
</svg>
