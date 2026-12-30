<script>
	import { t, tm } from '$lib/i18n/index.svelte.js';

	const tabs = ['inkjet', 'laser', 'dotmatrix', 'tinta', 'kontrak'];
	let tab = $state('inkjet');
	/** @type {{ n: string, p: string, note: string }[]} */
	const rows = $derived(tm(`landing.tarif.${tab}`));

	/** @param {KeyboardEvent} e */
	function onKey(e) {
		const i = tabs.indexOf(tab);
		let n = i;
		if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % tabs.length;
		else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
		else return;
		e.preventDefault();
		tab = tabs[n];
		document.getElementById(`tab-${tabs[n]}`)?.focus();
	}
</script>

<section id="tarif" class="bg-blk-k text-on-blk" aria-labelledby="tarif-title">
	<div class="colorbar"></div>
	<div class="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
		<div class="lg:col-span-4">
			<h2 id="tarif-title" class="text-[clamp(1.6rem,3vw,2.4rem)]">{t('landing.tarif.title')}</h2>
			<p class="mt-3 text-on-blk-muted">{t('landing.tarif.lead')}</p>
			<div role="tablist" aria-label={t('landing.tarif.list')} class="mt-6 flex flex-wrap gap-2 lg:flex-col lg:gap-0 lg:border-t lg:border-on-blk-muted/40">
				{#each tabs as tb (tb)}
					<button
						type="button"
						role="tab"
						id="tab-{tb}"
						aria-selected={tab === tb}
						aria-controls="tarif-panel"
						tabindex={tab === tb ? 0 : -1}
						class="min-h-11 border px-4 text-left text-[0.97rem] font-semibold transition lg:border-0 lg:border-b lg:border-on-blk-muted/40 {tab === tb
							? 'border-primary bg-primary text-primary-fg'
							: 'border-on-blk-muted/60 text-on-blk hover:bg-on-blk/10'}"
						onclick={() => (tab = tb)}
						onkeydown={onKey}>{t(`landing.tarif.tabs.${tb}`)}</button
					>
				{/each}
			</div>
		</div>

		<div id="tarif-panel" role="tabpanel" aria-labelledby="tab-{tab}" class="crop relative border-2 border-[var(--on-blk)] bg-panel p-5 text-on-panel sm:p-8 lg:col-span-8" style="--tick: var(--on-panel)">
			<ul class="grid grid-cols-1 gap-4">
				{#each rows as r (r.n)}
					<li>
						<div class="flex items-baseline gap-2">
							<span class="text-[1.02rem] font-semibold">{r.n}</span>
							<span class="min-w-6 flex-1 translate-y-[-0.3em] border-b-2 border-dotted border-[var(--on-panel)]/50" aria-hidden="true"></span>
							<span class="tnum font-display text-[1.15rem] font-semibold whitespace-nowrap">{r.p}</span>
						</div>
						{#if r.note}<p class="text-[0.88rem] text-muted">{r.note}</p>{/if}
					</li>
				{/each}
			</ul>
			<p class="mt-6 border-t-2 border-dashed border-line pt-4 text-[0.9rem] text-muted">{t('landing.tarif.foot')}</p>
		</div>
	</div>
</section>
