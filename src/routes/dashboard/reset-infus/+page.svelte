<script>
	import Plus from '@lucide/svelte/icons/plus';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Card from '$lib/components/Card.svelte';
	import Mini from '$lib/components/Mini.svelte';
	import DataTable from '$lib/components/DataTable.svelte';
	import Badge from '$lib/components/Badge.svelte';
	import Button from '$lib/components/Button.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import HBars from '$lib/charts/HBars.svelte';
	import Gauge from '$lib/charts/Gauge.svelte';
	import { makeJobs, JOB_TYPES, JOB_STATUSES, TECHS } from '$lib/data/printer.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	let jobs = $state(makeJobs());
	let type = $state('all');
	let nextNo = 211;
	/** @type {Record<string, 'neutral'|'primary'|'success'>} */
	const tone = { antre: 'neutral', dikerjakan: 'primary', selesai: 'success' };

	const rows = $derived(type === 'all' ? jobs : jobs.filter((j) => j.type === type));
	const byType = $derived(JOB_TYPES.map((k) => ({ label: t(`ri.types.${k}`), value: jobs.filter((j) => j.type === k).length })));
	const ink = $derived(
		/** @type {const} */ (['K', 'C', 'M', 'Y']).map((c) => ({
			label: t(`ri.colors.${c}`),
			value: jobs.reduce((s, j) => s + /** @type {number} */ (j[/** @type {'k'|'c'|'m'|'y'} */ (c.toLowerCase())]), 0),
			color: { K: 'var(--ink-k)', C: 'var(--ink-c)', M: 'var(--ink-m)', Y: 'var(--ink-y)' }[c]
		}))
	);
	const doneCount = $derived(jobs.filter((j) => j.status === 'selesai').length);

	const typeOptions = $derived([{ value: 'all', label: t('ri.allTypes') }, ...JOB_TYPES.map((k) => ({ value: k, label: t(`ri.types.${k}`) }))]);
	const columns = $derived([
		{ key: 'id', label: t('ri.col.id'), sortable: true },
		{ key: 'type', label: t('ri.col.type'), sortable: true },
		{ key: 'unit', label: t('ri.col.unit'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'tech', label: t('ri.col.tech'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'ink', label: t('ri.col.ink'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'status', label: t('ri.col.status'), sortable: true },
		{ key: 'price', label: t('ri.col.price'), sortable: true, align: /** @type {const} */ ('right') }
	]);

	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state(/** @type {string | null} */ (null));
	const blank = () => ({ type: 'resetWaste', unit: '', tech: TECHS[0], price: '', status: 'antre' });
	let form = $state(blank());
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	function openNew() {
		editingId = null;
		form = blank();
		errors = {};
		open = true;
	}
	/** @param {any} r */
	function openEdit(r) {
		editingId = r.id;
		form = { type: r.type, unit: r.unit, tech: r.tech, price: String(r.price), status: r.status };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (!/^UM-\d{4}$/.test(form.unit.trim().toUpperCase())) errors.unit = t('validation.required');
		const price = Number(form.price);
		if (!Number.isFinite(price) || price <= 0) errors.price = t('validation.positive');
		if (Object.keys(errors).length) return;
		const patch = { type: form.type, unit: form.unit.trim().toUpperCase(), tech: form.tech, price, status: form.status };
		if (editingId) {
			jobs = jobs.map((j) => (j.id === editingId ? { ...j, ...patch } : j));
			toast.success(t('toast.updated'));
		} else {
			jobs = [{ id: `RI-${String(nextNo++).padStart(4, '0')}`, model: '', k: 0, c: 0, m: 0, y: 0, doneAt: REF_DATE.toISOString(), ...patch }, ...jobs];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		jobs = jobs.filter((j) => j.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('ri.title')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('ri.title')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('ri.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_1.2fr_1fr]">
	<Mini title={t('ri.strip.byType')}><HBars items={byType} ariaLabel={t('ri.strip.byType')} /></Mini>
	<Mini title={t('ri.strip.ink')}><HBars items={ink} ariaLabel={t('ri.strip.ink')} format={(v) => `${v}`} /></Mini>
	<Mini title={t('ri.strip.pad')} class="md:col-span-2 xl:col-span-1">
		<Gauge value={68} max={100} label="68%" sub={t('ri.strip.padVal')} ariaLabel="{t('ri.strip.pad')}: {t('ri.strip.padVal')}" size={104} color="var(--ink-m)" />
		<p class="mt-2 text-xs text-muted">{t('ri.strip.done')}: <strong class="tnum text-fg">{doneCount}</strong></p>
	</Mini>
</div>

<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'unit', 'tech']} searchPlaceholder={t('ri.search')}>
		{#snippet toolbar()}
			<Select bind:value={type} options={typeOptions} aria-label={t('ri.filterType')} class="w-48" />
		{/snippet}
		{#snippet cell(row, col)}
			{#if col.key === 'id'}
				<span class="tnum text-xs font-bold">{row.id}</span>
			{:else if col.key === 'type'}
				<span class="font-medium">{t(`ri.types.${row.type}`)}</span>
			{:else if col.key === 'unit'}
				<span class="tnum text-xs">{row.unit}</span>
			{:else if col.key === 'tech'}
				{row.tech}
			{:else if col.key === 'ink'}
				<span class="inline-flex items-center gap-2" title="K {row.k} · C {row.c} · M {row.m} · Y {row.y}">
					{#each [['k', 'var(--ink-k)'], ['c', 'var(--ink-c)'], ['m', 'var(--ink-m)'], ['y', 'var(--ink-y)']] as [ch, col2] (ch)}
						<span class="tnum inline-flex items-center gap-1 text-xs"><span class="size-2.5 border border-fg/40" style="background:{col2}"></span>{row[ch]}</span>
					{/each}
				</span>
			{:else if col.key === 'status'}
				<Badge tone={tone[row.status]}>{t(`ri.jstatus.${row.status}`)}</Badge>
			{:else if col.key === 'price'}
				<span class="tnum font-semibold whitespace-nowrap">{formatRupiah(row.price)}</span>
			{/if}
		{/snippet}
		{#snippet actions(row)}
			<div class="inline-flex gap-0.5">
				<Button variant="ghost" size="icon" aria-label={t('action.edit')} title={t('action.edit')} onclick={() => openEdit(row)}><Pencil class="size-4" aria-hidden="true" /></Button>
				<Button variant="ghost" size="icon" class="text-bad" aria-label={t('action.delete')} title={t('action.delete')} onclick={() => ((deletingId = row.id), (confirmOpen = true))}><Trash2 class="size-4" aria-hidden="true" /></Button>
			</div>
		{/snippet}
	</DataTable>
</Card>

<Modal bind:open title={editingId ? t('ri.edit') : t('ri.add')}>
	<form id="ri-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Select label={t('ri.f.type')} bind:value={form.type} options={JOB_TYPES.map((k) => ({ value: k, label: t(`ri.types.${k}`) }))} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2" data-i18n-ignore>
			<Input label={t('ri.f.unit')} bind:value={form.unit} placeholder="UM-2431" required error={errors.unit} />
			<Select label={t('ri.f.tech')} bind:value={form.tech} options={TECHS.map((x) => ({ value: x, label: x }))} />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('ri.f.price')} type="number" min="0" step="5000" bind:value={form.price} required error={errors.price} />
			<Select label={t('ri.f.status')} bind:value={form.status} options={JOB_STATUSES.map((s) => ({ value: s, label: t(`ri.jstatus.${s}`) }))} />
		</div>
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="ri-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open={confirmOpen} title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm text-muted">{t('confirm.deleteText', { item: deletingId ?? '' })}</p>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (confirmOpen = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={remove}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
