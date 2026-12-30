<script>
	import { t, tm } from '$lib/i18n/index.svelte.js';

	/** @type {{ name: string, role: string, job: string, q: string }[]} */
	const items = $derived(tm('landing.ulasan.items'));
	let i = $state(0);

	/** @param {KeyboardEvent} e */
	function onKey(e) {
		const n = items.length;
		let next = i;
		if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % n;
		else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + n) % n;
		else return;
		e.preventDefault();
		i = next;
		document.getElementById(`rev-${next}`)?.focus();
	}
</script>

<section id="ulasan" class="bg-page py-14 lg:py-20" aria-labelledby="rev-title">
	<div class="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
		<h2 id="rev-title" class="max-w-[28ch] text-[clamp(1.6rem,3vw,2.4rem)]">{t('landing.ulasan.title')}</h2>
		<div class="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12">
			<div role="tablist" aria-label={t('landing.ulasan.pick')} class="flex flex-col border-t-2 border-[var(--shadow-ink)] lg:col-span-4">
				{#each items as it, k (k)}
					<button
						type="button"
						role="tab"
						id="rev-{k}"
						aria-selected={i === k}
						aria-controls="rev-panel"
						tabindex={i === k ? 0 : -1}
						class="flex min-h-14 flex-col justify-center border-b-2 border-[var(--shadow-ink)] px-3 py-2 text-left transition {i === k ? 'bg-primary text-primary-fg' : 'hover:bg-surface-2'}"
						onclick={() => (i = k)}
						onkeydown={onKey}
					>
						<span class="font-display text-[1.05rem] font-semibold">{it.name}</span>
						<span class="text-sm {i === k ? '' : 'text-muted'}">{it.role}</span>
					</button>
				{/each}
			</div>
			<div id="rev-panel" role="tabpanel" aria-labelledby="rev-{i}" class="crop relative border-2 border-[var(--shadow-ink)] bg-surface p-6 sm:p-10 lg:col-span-8">
				{#key i}
					<blockquote class="fade-in">
						<p class="font-display text-[clamp(1.3rem,2.4vw,1.9rem)] leading-snug font-medium text-balance">{items[i]?.q}</p>
						<footer class="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t-2 border-dashed border-line pt-4 text-sm">
							<cite class="font-semibold not-italic">{items[i]?.name}</cite>
							<span class="text-muted">{items[i]?.job}</span>
						</footer>
					</blockquote>
				{/key}
			</div>
		</div>
	</div>
</section>
