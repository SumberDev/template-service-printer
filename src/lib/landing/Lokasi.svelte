<script>
	import Button from '$lib/components/Button.svelte';
	import { t, tm } from '$lib/i18n/index.svelte.js';

	/** @type {{ onorder: () => void }} */
	let { onorder } = $props();
	/** @type {{ d: string, h: string }[]} */
	const days = $derived(tm('landing.lokasi.days'));
</script>

<section id="lokasi" class="bg-blk-c text-on-blk" aria-labelledby="lok-title">
	<div class="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
		<div class="lg:col-span-5">
			<h2 id="lok-title" class="text-[clamp(1.8rem,3.4vw,2.8rem)]">{t('landing.lokasi.title')}</h2>
			<address class="mt-5 text-[1.1rem] not-italic">
				<p class="font-semibold">{t('landing.lokasi.address')}</p>
				<p class="mt-1 text-on-blk-muted">{t('landing.lokasi.landmark')}</p>
			</address>

			<h3 class="mt-8 text-lg">{t('landing.lokasi.hours')}</h3>
			<dl class="mt-3 border-t border-on-blk-muted/50">
				{#each days as d, k (k)}
					<div class="flex items-baseline justify-between gap-4 border-b border-on-blk-muted/50 py-2.5">
						<dt>{d.d}</dt>
						<dd class="tnum font-semibold">{d.h}</dd>
					</div>
				{/each}
			</dl>

			<p class="mt-5 text-sm text-on-blk-muted"><span class="font-semibold text-on-blk">{t('landing.lokasi.area')}:</span> {t('landing.lokasi.areaList')}</p>

			<div class="mt-6 flex flex-wrap items-center gap-3">
				<Button size="lg" onclick={onorder}>{t('landing.lokasi.book')}</Button>
				<a href="tel:03415550142" class="tnum inline-flex min-h-12 items-center border-2 border-on-blk px-5 font-semibold hover:bg-on-blk/10">{t('landing.lokasi.phone')} 0341-555-0142</a>
			</div>
			<p class="tnum mt-3 text-sm text-on-blk-muted">{t('landing.lokasi.wa')} 0812-5550-0142</p>
		</div>

		<div class="lg:col-span-7">
			<div class="crop relative border-2 border-[var(--on-blk)] bg-panel text-on-panel" style="--tick: var(--on-panel)">
				<svg viewBox="0 0 640 440" class="block h-auto w-full" role="img" aria-label={t('a11y.map')}>
					<rect width="640" height="440" fill="var(--panel)" />
					<path d="M0 360 C 120 330, 200 392, 330 360 S 540 330, 640 372 L640 440 L0 440Z" fill="var(--ink-c)" opacity=".25" />
					<text x="470" y="414" class="fill-muted" font-size="14" font-style="italic">{t('landing.lokasi.river')}</text>
					<g fill="none" stroke="var(--on-panel)" stroke-width="14" stroke-linecap="square" opacity=".12">
						<path d="M0 150H640" />
						<path d="M180 0V440" />
						<path d="M430 0V330" />
						<path d="M0 270H640" />
					</g>
					<g fill="none" stroke="var(--line)" stroke-width="10">
						<path d="M0 150H640" />
						<path d="M180 0V440" />
						<path d="M430 0V330" />
						<path d="M0 270H640" />
					</g>
					<g fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.5">
						<rect x="200" y="30" width="110" height="90" />
						<rect x="320" y="30" width="90" height="90" />
						<rect x="450" y="40" width="150" height="80" />
						<rect x="30" y="40" width="130" height="80" />
						<rect x="200" y="170" width="90" height="80" />
						<rect x="450" y="170" width="140" height="80" />
						<rect x="30" y="170" width="130" height="80" />
						<rect x="300" y="170" width="110" height="80" />
					</g>
					<g font-size="15" class="fill-fg" font-weight="600">
						<text x="30" y="144">{t('landing.lokasi.street1')}</text>
						<text x="192" y="300" transform="rotate(-90 192 300)">{t('landing.lokasi.street2')}</text>
						<text x="440" y="262" transform="rotate(-90 440 262)">{t('landing.lokasi.street3')}</text>
					</g>
					<!-- pin bengkel -->
					<g transform="translate(250 150)">
						<circle r="30" fill="var(--ink-y)" opacity=".5" />
						<rect x="-14" y="-52" width="28" height="30" fill="var(--blk-k)" />
						<path d="M-8 -22h16L0 -8z" fill="var(--blk-k)" />
						<circle cx="0" cy="-37" r="7" fill="none" stroke="var(--on-blk)" stroke-width="2" />
						<path d="M0 -47v20M-10 -37h20" stroke="var(--on-blk)" stroke-width="2" />
					</g>
					<g transform="translate(266 94)">
						<rect width="168" height="30" fill="var(--blk-k)" />
						<text x="10" y="20" font-size="14" font-weight="700" fill="var(--on-blk)">{t('landing.lokasi.pin')}</text>
					</g>
					<text x="24" y="420" font-size="13" class="fill-muted">{t('landing.lokasi.walk')}</text>
				</svg>
			</div>
		</div>
	</div>
</section>
