<script>
	import Button from '$lib/components/Button.svelte';
	import { POPULAR, quote } from '$lib/data/pricing.js';
	import { setOrder } from '$lib/stores/order.svelte.js';
	import { t, tm } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	/** @type {{ who: string, story: string }[]} */
	const items = $derived(tm('landing.populer.items'));
	const spans = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7'];

	/** @param {typeof POPULAR[number]} p */
	function use(p) {
		setOrder({ type: p.type, service: p.service, units: p.units, pickup: p.pickup });
		document.getElementById('pesan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}
</script>

<section class="bg-page py-14 lg:py-20" aria-labelledby="pop-title">
	<div class="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
		<div class="max-w-[60ch]">
			<h2 id="pop-title" class="text-[clamp(1.6rem,3vw,2.4rem)]">{t('landing.populer.title')}</h2>
			<p class="mt-3 text-muted">{t('landing.populer.lead')}</p>
		</div>
		<ul class="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
			{#each POPULAR as p, i (p.id)}
				{@const q = quote(p)}
				<li class="flex flex-col border-2 border-[var(--shadow-ink)] bg-surface hard {spans[i]}">
					<div class="flex items-center justify-between gap-3 border-b-2 border-dashed border-line px-5 py-3">
						<p class="font-display text-[1.15rem] font-semibold">{items[i]?.who}</p>
						<p class="tnum shrink-0 text-sm text-muted">{t(`kind.${p.type}`)} × {p.units}</p>
					</div>
					<div class="flex flex-1 flex-col p-5">
						<p class="text-[0.97rem]">{items[i]?.story}</p>
						<p class="mt-3 text-sm font-semibold">{t(`svc.${p.service}.${p.type}`)}</p>
						<div class="mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-5">
							<Button variant="outline" onclick={() => use(p)}>{t('landing.populer.use')}</Button>
							<div class="text-right">
								<p class="text-xs text-muted">{t('landing.populer.total')}</p>
								<p class="tnum font-display text-2xl leading-tight font-semibold">{formatRupiah(q.total)}</p>
							</div>
						</div>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>
