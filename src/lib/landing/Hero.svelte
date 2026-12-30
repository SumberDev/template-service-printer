<script>
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import Button from '$lib/components/Button.svelte';
	import Illus from '$lib/components/Illus.svelte';
	import ThreeCanvas from '$lib/three/ThreeCanvas.svelte';
	import { order, setOrder } from '$lib/stores/order.svelte.js';
	import { quote, TYPES, SERVICES } from '$lib/data/pricing.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	/** @type {{ onorder: () => void }} */
	let { onorder } = $props();

	const q = $derived(quote(order));
	const dur = $derived(order.units > 3 && order.service !== 'part' ? t('dur.batch') : t(`dur.${order.service}`));
	const warranty = $derived(q.warranty ? t('warranty.days', { n: q.warranty }) : t('warranty.none'));
	const kindArt = $derived(/** @type {'inkjet'|'laser'|'dotmatrix'} */ (order.type));
</script>

<section id="pesan" class="relative isolate overflow-hidden bg-wall text-on-wall">
	<div class="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-[34%] border-t-2 border-[var(--on-wall)] bg-floor lg:block" aria-hidden="true"></div>

	<div class="mx-auto grid max-w-[1240px] grid-cols-1 gap-x-8 px-4 pt-8 pb-10 sm:px-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:px-8 lg:pt-10 lg:pb-14">
		<div class="lg:col-span-7 lg:row-start-1">
			<p class="flex items-start gap-2 text-sm font-medium">
				<svg viewBox="0 0 24 24" class="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="6" /><path d="M12 2v20M2 12h20" /></svg>
				<span>{t('landing.hero.eyebrow')}</span>
			</p>
			<h1 class="mt-3 max-w-[22ch] text-[clamp(2rem,3.5vw,3.15rem)] font-semibold text-balance">{t('landing.hero.title')}</h1>
			<p class="mt-4 max-w-[52ch] text-[1.05rem]">{t('landing.hero.lead')}</p>
			<p class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
				<span class="tnum">{t('landing.hero.since')}</span>
				<a href="#tarif" class="inline-flex min-h-8 items-center font-semibold underline decoration-2 underline-offset-4">{t('landing.hero.prices')}</a>
			</p>
		</div>

		<!-- Ruang pamer: printer 3D di atas alas bundar -->
		<div class="relative -mx-4 mt-4 h-[250px] sm:-mx-6 sm:h-[330px] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:mt-0 lg:h-auto lg:min-h-[560px] xl:-mr-[max(0px,calc((100vw-1240px)/2))]">
			<div class="absolute inset-x-0 bottom-0 h-[34%] border-t-2 border-[var(--on-wall)] bg-floor lg:hidden" aria-hidden="true"></div>
			<div class="absolute inset-0">
			<ThreeCanvas load={() => import('$lib/three/scenes/printer.js')} label={t('a11y.stage')} class="size-full">
				{#snippet fallback()}
					<div class="grid size-full place-items-center">
						<Illus kind={kindArt} plinth class="max-h-full max-w-[520px] [mask-image:radial-gradient(closest-side,#000_72%,transparent)]" />
					</div>
				{/snippet}
			</ThreeCanvas>
			</div>
		</div>

		<!-- Papan pesanan -->
		<form
			class="crop relative mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-2 border-[var(--shadow-ink)] bg-panel p-4 text-on-panel hard sm:p-6 lg:col-span-7 lg:row-start-2 lg:mt-6 lg:grid-cols-[1.25fr_1fr] lg:self-end"
			onsubmit={(e) => {
				e.preventDefault();
				onorder();
			}}
			aria-labelledby="tool-title"
		>
			<h2 id="tool-title" class="text-xl lg:col-span-2">{t('landing.tool.title')}</h2>

			<div class="grid min-w-0 grid-cols-1 gap-4">
				<fieldset class="min-w-0">
					<legend class="mb-1.5 text-sm font-semibold">{t('landing.tool.type')}</legend>
					<div class="grid grid-cols-3 gap-1.5">
						{#each TYPES as ty (ty)}
							<label class="relative cursor-pointer">
								<input type="radio" name="ptype" value={ty} class="peer sr-only" checked={order.type === ty} onchange={() => setOrder({ type: ty })} />
								<span class="flex min-h-11 items-center justify-center border border-[var(--line)] bg-surface px-1 text-center text-sm font-semibold peer-checked:border-[var(--shadow-ink)] peer-checked:bg-primary peer-checked:text-primary-fg peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]">{t(`kind.${ty}`)}</span>
							</label>
						{/each}
					</div>
					<p class="mt-1.5 min-h-[2.6em] text-[0.8rem] text-muted">{t(`landing.tool.typeHint.${order.type}`)}</p>
				</fieldset>

				<fieldset class="min-w-0">
					<legend class="mb-1.5 text-sm font-semibold">{t('landing.tool.what')}</legend>
					<div class="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
						{#each SERVICES as s (s)}
							<label class="relative cursor-pointer">
								<input type="radio" name="pservice" value={s} class="peer sr-only" checked={order.service === s} onchange={() => setOrder({ service: s })} />
								<span class="flex min-h-11 items-center border border-[var(--line)] bg-surface px-3 text-sm font-medium peer-checked:border-[var(--shadow-ink)] peer-checked:bg-primary peer-checked:font-semibold peer-checked:text-primary-fg peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]">{t(`svc.${s}.${order.type}`)}</span>
							</label>
						{/each}
					</div>
				</fieldset>
			</div>

			<div class="grid min-w-0 grid-cols-1 content-start gap-4">
				<div class="flex items-center justify-between gap-4">
					<p id="units-label" class="text-sm font-semibold">{t('landing.tool.units')}</p>
					<div class="inline-flex items-stretch border border-[var(--shadow-ink)]" role="group" aria-labelledby="units-label">
						<button type="button" class="grid size-11 place-items-center bg-surface hover:bg-surface-2 disabled:opacity-40" aria-label={t('landing.tool.minus')} disabled={order.units <= 1} onclick={() => setOrder({ units: order.units - 1 })}><Minus class="size-4" aria-hidden="true" /></button>
						<output class="tnum grid min-w-12 place-items-center border-x border-[var(--shadow-ink)] bg-panel text-lg font-semibold" aria-live="polite">{order.units}</output>
						<button type="button" class="grid size-11 place-items-center bg-surface hover:bg-surface-2 disabled:opacity-40" aria-label={t('landing.tool.plus')} disabled={order.units >= 10} onclick={() => setOrder({ units: order.units + 1 })}><Plus class="size-4" aria-hidden="true" /></button>
					</div>
				</div>
				<fieldset class="min-w-0">
					<legend class="mb-1.5 text-sm font-semibold">{t('landing.tool.how')}</legend>
					<div class="grid grid-cols-2 gap-1.5">
						{#each [false, true] as pk (pk)}
							<label class="relative cursor-pointer">
								<input type="radio" name="phow" class="peer sr-only" checked={order.pickup === pk} onchange={() => setOrder({ pickup: pk })} />
								<span class="flex min-h-11 items-center justify-center border border-[var(--line)] bg-surface px-2 text-center text-sm font-semibold peer-checked:border-[var(--shadow-ink)] peer-checked:bg-primary peer-checked:text-primary-fg peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--ring)]">{pk ? t('landing.tool.pickup') : t('landing.tool.bring')}</span>
							</label>
						{/each}
					</div>
				</fieldset>
				{#if order.pickup}<p class="-mt-2 text-[0.8rem] text-muted">{t('landing.tool.pickupNote')}</p>{/if}

				<div class="border-t-2 border-dashed border-[var(--line)] pt-3" aria-live="polite">
					<p class="text-sm text-muted">{t('landing.tool.estimate')}</p>
					<p class="font-display tnum text-[2.1rem] leading-none font-semibold">{formatRupiah(q.total)}</p>
					<dl class="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
						<dt class="text-muted">{t('landing.tool.time')}</dt>
						<dd class="font-semibold">{dur}</dd>
					</dl>
					<p class="mt-0.5 text-sm">{warranty}</p>
					{#if q.discount > 0}
						<p class="mt-1 text-sm font-medium text-ok">{t('landing.tool.discount', { pct: Math.round(q.rate * 100), n: order.units })}</p>
					{/if}
					{#if q.pickupFee > 0}
						<p class="mt-0.5 text-sm text-muted">{t('landing.tool.pickupFee')} {formatRupiah(q.pickupFee)}</p>
					{/if}
				</div>
				<Button type="submit" size="lg" block>{t('landing.tool.order')}</Button>
			</div>
			<p class="text-[0.78rem] text-muted lg:col-span-2">{t('landing.tool.note')}</p>
		</form>
	</div>
</section>
