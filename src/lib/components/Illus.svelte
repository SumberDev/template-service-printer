<script>
	/**
	 * Ilustrasi SVG buatan sendiri (tanpa foto). Warna dari token, ikut terang/gelap.
	 * kind: inkjet | head | pad | bottles | dotmatrix | laser
	 */
	/** @type {{ kind: 'inkjet'|'head'|'pad'|'bottles'|'dotmatrix'|'laser', label?: string, plinth?: boolean, class?: string }} */
	let { kind, label = '', plinth = false, class: klass = '' } = $props();
	const nozzles = Array.from({ length: 28 }, (_, i) => i);
</script>

<svg
	viewBox="0 0 320 240"
	class="block h-auto w-full {klass}"
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
	preserveAspectRatio="xMidYMid slice"
>
	<rect width="320" height="240" fill="var(--wall)" />
	<rect y="176" width="320" height="64" fill="var(--floor)" />
	<rect y="175" width="320" height="2" fill="var(--on-wall)" opacity=".35" />

	{#if plinth || kind === 'inkjet' || kind === 'laser' || kind === 'dotmatrix'}
		<ellipse cx="160" cy="196" rx="112" ry="20" fill="var(--panel)" />
		<ellipse cx="160" cy="191" rx="112" ry="20" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="1.5" />
		<ellipse cx="160" cy="191" rx="98" ry="15" fill="none" stroke="var(--on-panel)" stroke-width="1" stroke-dasharray="3 4" opacity=".6" />
	{/if}

	{#if kind === 'inkjet'}
		<rect x="88" y="104" width="144" height="70" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="2" />
		<rect x="88" y="94" width="144" height="14" fill="var(--blk-k)" />
		<rect x="98" y="96" width="124" height="6" fill="var(--on-blk)" opacity=".25" />
		<rect x="104" y="118" width="40" height="8" fill="var(--blk-k)" />
		<circle cx="204" cy="122" r="3" fill="var(--ink-y)" stroke="var(--on-panel)" stroke-width=".8" />
		<rect x="110" y="150" width="100" height="14" fill="var(--blk-k)" />
		<g transform="translate(116 152)">
			<rect width="88" height="40" fill="#fbf8f0" stroke="var(--on-panel)" stroke-width="1.2" />
			<rect x="6" y="6" width="19" height="6" fill="var(--ink-k)" />
			<rect x="27" y="6" width="19" height="6" fill="var(--ink-c)" />
			<rect x="48" y="6" width="19" height="6" fill="var(--ink-m)" />
			<rect x="69" y="6" width="13" height="6" fill="var(--ink-y)" />
			<path d="M8 20h60M8 25h46M8 30h54" stroke="var(--blk-k)" stroke-width="1.4" />
		</g>
	{:else if kind === 'laser'}
		<rect x="96" y="70" width="128" height="104" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="2" />
		<rect x="96" y="62" width="128" height="12" fill="var(--blk-k)" />
		{#each ['var(--ink-k)', 'var(--ink-c)', 'var(--ink-m)', 'var(--ink-y)'] as c, i (i)}
			<rect x={108 + i * 28} y="92" width="22" height="42" fill={c} />
		{/each}
		<rect x="96" y="152" width="128" height="22" fill="var(--blk-k)" />
	{:else if kind === 'dotmatrix'}
		<rect x="78" y="118" width="164" height="56" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="2" />
		<rect x="90" y="106" width="140" height="14" fill="var(--blk-k)" />
		<rect x="120" y="40" width="80" height="68" fill="#fbf8f0" stroke="var(--on-panel)" stroke-width="1.2" />
		{#each [0, 1, 2, 3, 4, 5, 6] as k (k)}
			<circle cx="126" cy={48 + k * 9} r="1.6" fill="var(--blk-k)" opacity=".55" />
			<circle cx="194" cy={48 + k * 9} r="1.6" fill="var(--blk-k)" opacity=".55" />
		{/each}
		<path d="M136 56h40M136 66h52M136 76h34M136 86h46" stroke="var(--blk-k)" stroke-width="2.2" stroke-dasharray="2 3" />
	{:else if kind === 'head'}
		<rect x="40" y="60" width="240" height="78" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="2" />
		<rect x="40" y="60" width="240" height="14" fill="var(--blk-k)" />
		{#each nozzles as i (i)}
			{@const g = Math.floor(i / 7)}
			<rect
				x={54 + i * 8 + g * 2}
				y="84"
				width="3"
				height={i === 9 || i === 10 || i === 17 ? 9 : 42}
				fill={['var(--ink-k)', 'var(--ink-c)', 'var(--ink-m)', 'var(--ink-y)'][g]}
			/>
		{/each}
		<path d="M8 160h304" stroke="var(--on-wall)" stroke-width="1" opacity=".4" />
		<path d="M170 148c-6 10-10 16-10 22a10 10 0 0 0 20 0c0-6-4-12-10-22z" fill="var(--ink-m)" stroke="var(--on-wall)" stroke-width="1.5" transform="translate(0 4)" />
	{:else if kind === 'pad'}
		<rect x="70" y="96" width="180" height="64" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="2" />
		{#each Array.from({ length: 5 }, (_, r) => r) as r (r)}
			{#each Array.from({ length: 14 }, (_, c) => c) as c (c)}
				<circle cx={82 + c * 12.4} cy={106 + r * 11} r="2" fill="var(--blk-k)" opacity={0.15 + ((r * 7 + c * 3) % 9) * 0.07} />
			{/each}
		{/each}
		<rect x="70" y="150" width="180" height="10" fill="var(--ink-k)" opacity=".85" />
		<rect x="70" y="60" width="86" height="26" fill="var(--blk-k)" />
		<rect x="76" y="68" width="58" height="10" fill="var(--ink-y)" />
	{:else if kind === 'bottles'}
		{#each ['var(--ink-k)', 'var(--ink-c)', 'var(--ink-m)', 'var(--ink-y)'] as c, i (i)}
			<g transform="translate({62 + i * 54} 74)">
				<rect x="8" y="0" width="16" height="12" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="1.5" />
				<path d="M2 14h28v72H2z" fill="var(--panel)" stroke="var(--on-panel)" stroke-width="2" />
				<rect x="5" y="40" width="22" height="43" fill={c} />
				<rect x="5" y="22" width="22" height="10" fill="var(--on-panel)" opacity=".15" />
			</g>
			<path d="M{78 + i * 54} 74 C {78 + i * 54} 40, {96 + i * 8} 36, {110 + i * 14} 34" fill="none" stroke={c} stroke-width="2.4" />
		{/each}
	{/if}
</svg>
