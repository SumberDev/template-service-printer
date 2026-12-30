<script>
	import Card from '$lib/components/Card.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Gauge from '$lib/charts/Gauge.svelte';
	import StackBars from '$lib/charts/StackBars.svelte';
	import Donut from '$lib/charts/Donut.svelte';
	import HBars from '$lib/charts/HBars.svelte';
	import Spark from '$lib/charts/Spark.svelte';
	import { makeUnits, makeContracts, makeStock, AGENDA, WEEK } from '$lib/data/printer.js';
	import { formatDate } from '$lib/utils/format.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	const units = makeUnits();
	const contracts = makeContracts();
	const stock = makeStock();
	const inShop = units.filter((u) => u.status !== 'diambil').length;
	const ready = units.filter((u) => u.status === 'siap').length;
	const late = contracts.filter((c) => c.status === 'terlambat').length;
	const low = stock.filter((s) => s.stock < s.min).length;

	const strip = $derived([
		{ key: 'inShop', v: inShop, spark: [11, 13, 12, 15, 14, 17, inShop], color: 'var(--ink-k)' },
		{ key: 'ready', v: ready, spark: [2, 4, 3, 6, 4, 5, ready], color: 'var(--ok)' },
		{ key: 'late', v: late, spark: [0, 1, 1, 2, 1, 3, late], color: 'var(--bad)' },
		{ key: 'low', v: low, spark: [3, 4, 6, 5, 7, 6, low], color: 'var(--warn)' }
	]);

	const series = $derived([
		{ key: 'jasa', label: t('dash.layers.jasa'), color: 'var(--ink-y)' },
		{ key: 'tinta', label: t('dash.layers.tinta'), color: 'var(--ink-c)' },
		{ key: 'part', label: t('dash.layers.part'), color: 'var(--ink-m)' },
		{ key: 'kontrak', label: t('dash.layers.kontrak'), color: 'var(--ink-k)' }
	]);
	const week = $derived(WEEK.map((w) => ({ label: t(`dash.days.${w.d}`), parts: { jasa: w.jasa, tinta: w.tinta, part: w.part, kontrak: w.kontrak } })));
	const methods = $derived([
		{ label: t('dash.pay.tunai'), value: 46, color: 'var(--ink-y)' },
		{ label: t('dash.pay.qris'), value: 34, color: 'var(--ink-c)' },
		{ label: t('dash.pay.transfer'), value: 20, color: 'var(--ink-m)' }
	]);
	const sources = $derived([
		{ label: t('dash.src.langganan'), value: 38, color: 'var(--ink-y)' },
		{ label: t('dash.src.kantor'), value: 27, color: 'var(--ink-c)' },
		{ label: t('dash.src.peta'), value: 19, color: 'var(--ink-m)' },
		{ label: t('dash.src.teman'), value: 12, color: 'var(--ink-k)' },
		{ label: t('dash.src.lewat'), value: 6, color: 'var(--muted)' }
	]);

	const busyDesks = [1, 2, 4];
	const zones = $derived({
		loket: t('dash.zoneStat.loket', { n: units.filter((u) => u.status === 'diterima').length }),
		meja: t('dash.zoneStat.meja', { n: busyDesks.length }),
		rak: t('dash.zoneStat.rak', { n: low }),
		kantor: t('dash.zoneStat.kantor', { n: 4 }),
		uji: t('dash.zoneStat.uji', { n: 7 })
	});
	const agendaTone = /** @type {const} */ ({ done: 'success', now: 'primary', next: 'neutral' });
</script>

<svelte:head><title>{t('meta.dashTitle')} · {t('brand.name')}</title></svelte:head>

<div class="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
	<h1 class="text-[1.7rem]">{t('dash.title')}</h1>
	<p class="tnum text-sm text-muted">{formatDate(REF_DATE, 'full', i18n.intl)}</p>
</div>

<ul class="mb-6 grid grid-cols-2 border-2 border-[var(--shadow-ink)] bg-surface lg:grid-cols-4">
	{#each strip as s, k (s.key)}
		<li class="min-w-0 px-4 py-3 {k % 2 === 1 ? 'border-l-2' : ''} {k > 1 ? 'border-t-2 lg:border-t-0' : ''} {k > 0 ? 'lg:border-l-2' : ''} border-[var(--shadow-ink)]">
			<p class="text-xs leading-tight text-muted">{t(`dash.strip.${s.key}`)}</p>
			<div class="mt-1 flex items-end justify-between gap-2">
				<p class="font-display tnum text-[1.7rem] leading-none font-semibold">{s.v}</p>
				<Spark data={s.spark} color={s.color} width={72} />
			</div>
		</li>
	{/each}
</ul>

<div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
	<div class="grid grid-cols-1 content-start gap-5 xl:col-span-5">
	<Card title={t('dash.agenda')}>
		<ol class="relative grid grid-cols-1">
			{#each AGENDA as [time, key, state], k (key)}
				<li class="relative grid grid-cols-[3.4rem_1.5rem_1fr] items-start gap-x-1 py-2.5 {state === 'now' ? 'bg-primary-soft -mx-3 px-3' : ''}">
					<span class="tnum pt-0.5 text-sm font-semibold">{time}</span>
					<span class="relative flex h-full justify-center" aria-hidden="true">
						<span class="absolute top-1 bottom-[-0.9rem] w-px bg-line {k === AGENDA.length - 1 ? 'hidden' : ''}"></span>
						<span class="relative mt-1 size-3 border-2 border-fg {state === 'done' ? 'bg-fg' : state === 'now' ? 'bg-primary' : 'bg-surface'}"></span>
					</span>
					<div class="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">
						<p class="min-w-0 text-[0.95rem] {state === 'done' ? 'text-muted' : 'font-medium'}">{t(`dash.ag.${key}`)}</p>
						<Badge tone={agendaTone[/** @type {'done'|'now'|'next'} */ (state)]}>{t(`dash.agStatus.${state}`)}</Badge>
					</div>
				</li>
			{/each}
		</ol>
	</Card>
	<Card title={t('dash.sources')}>
		<HBars items={sources} ariaLabel={t('dash.sources')} format={(v) => `${v}%`} />
	</Card>
	</div>

	<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:col-span-7">
		<Card title={t('dash.map')} description={t('dash.mapHint')} class="sm:col-span-2">
			<svg viewBox="0 0 560 250" class="h-auto w-full" role="group" aria-label={t('a11y.floorplan')}>
				<rect x="4" y="4" width="552" height="242" fill="var(--surface-2)" stroke="var(--fg)" stroke-width="3" />
				<!-- Loket -->
				<a href={link('/dashboard/unit-masuk')} aria-label="{t('dash.zones.loket')}: {zones.loket}" class="group">
					<rect x="16" y="140" width="130" height="90" fill="var(--surface)" stroke="var(--fg)" stroke-width="2" class="group-hover:fill-[var(--primary-soft)]" />
					<text x="28" y="168" class="fill-fg" font-size="15" font-weight="700">{t('dash.zones.loket')}</text>
					<text x="28" y="188" class="fill-muted" font-size="12.5">{zones.loket}</text>
					<rect x="28" y="198" width="60" height="18" fill="var(--blk-k)" />
				</a>
				<!-- Meja servis -->
				<a href={link('/dashboard/reset-infus')} aria-label="{t('dash.zones.meja')}: {zones.meja}" class="group">
					<rect x="164" y="16" width="268" height="124" fill="var(--surface)" stroke="var(--fg)" stroke-width="2" class="group-hover:fill-[var(--primary-soft)]" />
					<text x="176" y="40" class="fill-fg" font-size="15" font-weight="700">{t('dash.zones.meja')}</text>
					<text x="176" y="58" class="fill-muted" font-size="12.5">{zones.meja}</text>
					{#each [1, 2, 3, 4, 5] as d (d)}
						<rect x={176 + (d - 1) * 50} y="76" width="42" height="40" fill={busyDesks.includes(d) ? 'var(--ink-y)' : 'var(--page)'} stroke="var(--fg)" stroke-width="1.8" />
						<text x={197 + (d - 1) * 50} y="101" text-anchor="middle" font-size="13" font-weight="700" class="tnum" fill="var(--on-wall)">{busyDesks.includes(d) ? 'M' + d : ''}</text>
						{#if !busyDesks.includes(d)}<text x={197 + (d - 1) * 50} y="101" text-anchor="middle" font-size="13" class="fill-muted tnum">M{d}</text>{/if}
					{/each}
				</a>
				<!-- Kontrak -->
				<a href={link('/dashboard/kontrak-kantor')} aria-label="{t('dash.zones.kantor')}: {zones.kantor}" class="group">
					<rect x="16" y="16" width="132" height="110" fill="var(--surface)" stroke="var(--fg)" stroke-width="2" class="group-hover:fill-[var(--primary-soft)]" />
					<text x="28" y="44" class="fill-fg" font-size="15" font-weight="700">{t('dash.zones.kantor')}</text>
					<text x="28" y="64" class="fill-muted" font-size="12.5">{zones.kantor}</text>
					<rect x="28" y="80" width="56" height="30" fill="var(--blk-c)" />
				</a>
				<!-- Rak part -->
				<a href={link('/dashboard/stok')} aria-label="{t('dash.zones.rak')}: {zones.rak}" class="group">
					<rect x="448" y="16" width="96" height="214" fill="var(--surface)" stroke="var(--fg)" stroke-width="2" class="group-hover:fill-[var(--primary-soft)]" />
					<text x="458" y="40" class="fill-fg" font-size="15" font-weight="700">{t('dash.zones.rak')}</text>
					<text x="458" y="58" class="fill-muted" font-size="12.5">{zones.rak}</text>
					{#each [0, 1, 2, 3, 4] as r (r)}
						<rect x="458" y={74 + r * 30} width="76" height="22" fill="none" stroke="var(--fg)" stroke-width="1.4" />
						<rect x="462" y={78 + r * 30} width={[52, 30, 60, 18, 44][r]} height="14" fill={['var(--ink-k)', 'var(--ink-c)', 'var(--ink-m)', 'var(--bad)', 'var(--ink-y)'][r]} />
					{/each}
				</a>
				<!-- Uji cetak -->
				<g>
					<rect x="164" y="156" width="268" height="74" fill="var(--surface)" stroke="var(--fg)" stroke-width="2" stroke-dasharray="6 4" />
					<text x="176" y="182" class="fill-fg" font-size="15" font-weight="700">{t('dash.zones.uji')}</text>
					<text x="176" y="200" class="fill-muted" font-size="12.5">{zones.uji}</text>
					<g transform="translate(330 170)">
						<rect width="14" height="44" fill="var(--ink-k)" /><rect x="16" width="14" height="44" fill="var(--ink-c)" /><rect x="32" width="14" height="44" fill="var(--ink-m)" /><rect x="48" width="14" height="44" fill="var(--ink-y)" />
					</g>
				</g>
			</svg>
		</Card>

		<Card title={t('dash.gauge')}>
			<Gauge value={busyDesks.length} max={5} label="{busyDesks.length}/5" sub={t('dash.gaugeOf')} ariaLabel="{t('dash.gauge')}: {busyDesks.length} / 5" />
		</Card>
		<Card title={t('dash.methods')}>
			<Donut data={methods} center="3,1 jt" ariaLabel={t('dash.methods')} />
		</Card>
		<Card title={t('dash.week')} class="sm:col-span-2">
			<StackBars data={week} {series} unit={t('dash.weekUnit')} ariaLabel={t('dash.week')} />
		</Card>
	</div>
</div>
