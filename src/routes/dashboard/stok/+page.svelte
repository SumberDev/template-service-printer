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
	import Donut from '$lib/charts/Donut.svelte';
	import { makeStock, STOCK_CATS } from '$lib/data/printer.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';

	let items = $state(makeStock());
	let cat = $state('all');
	let nextNo = 100;
	/** @param {{ stock: number, min: number }} s */
	const stockState = (s) => (s.stock === 0 ? 'out' : s.stock < s.min ? 'low' : 'ok');
	/** @type {Record<string, 'success'|'warning'|'danger'>} */
	const tone = { ok: 'success', low: 'warning', out: 'danger' };

	const rows = $derived((cat === 'all' ? items : items.filter((s) => s.cat === cat)).map((s) => ({ ...s, state: stockState(s) })));
	const inkByColor = $derived(
		['K', 'C', 'M', 'Y'].map((c) => ({
			label: t(`ri.colors.${c}`),
			value: items.filter((s) => s.color === c && (s.cat === 'tinta' || s.cat === 'toner')).reduce((a, s) => a + s.stock, 0),
			color: { K: 'var(--ink-k)', C: 'var(--ink-c)', M: 'var(--ink-m)', Y: 'var(--ink-y)' }[c]
		}))
	);
	const valueByCat = $derived(
		STOCK_CATS.map((c, i) => ({
			label: t(`st.cat.${c}`),
			value: items.filter((s) => s.cat === c).reduce((a, s) => a + s.stock * s.price, 0),
			color: ['var(--ink-y)', 'var(--ink-c)', 'var(--ink-m)', 'var(--ink-k)'][i]
		}))
	);
	const lowItems = $derived(items.filter((s) => s.stock < s.min));
	const totalValue = $derived(Math.round(valueByCat.reduce((a, v) => a + v.value, 0) / 1000000));

	const catOptions = $derived([{ value: 'all', label: t('st.allCats') }, ...STOCK_CATS.map((c) => ({ value: c, label: t(`st.cat.${c}`) }))]);
	const columns = $derived([
		{ key: 'name', label: t('st.col.name'), sortable: true },
		{ key: 'cat', label: t('st.col.cat'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'stock', label: t('st.col.stock'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'min', label: t('st.col.min'), hideBelow: /** @type {const} */ ('lg'), align: /** @type {const} */ ('right') },
		{ key: 'state', label: t('st.col.state'), sortable: true },
		{ key: 'price', label: t('st.col.price'), sortable: true, align: /** @type {const} */ ('right') }
	]);

	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state(/** @type {string | null} */ (null));
	const blank = () => ({ name: '', cat: 'tinta', stock: '', min: '5', price: '' });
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
		form = { name: r.name, cat: r.cat, stock: String(r.stock), min: String(r.min), price: String(r.price) };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.name.trim().length < 3) errors.name = t('validation.required');
		const stock = Number(form.stock);
		if (!Number.isInteger(stock) || stock < 0) errors.stock = t('validation.integer');
		const price = Number(form.price);
		if (!Number.isFinite(price) || price <= 0) errors.price = t('validation.positive');
		if (Object.keys(errors).length) return;
		const patch = { name: form.name.trim(), cat: form.cat, stock, min: Number(form.min) || 0, price };
		if (editingId) {
			items = items.map((s) => (s.id === editingId ? { ...s, ...patch } : s));
			toast.success(t('toast.updated'));
		} else {
			items = [{ id: `ST-${nextNo++}`, color: '', unit: 'buah', updatedAt: REF_DATE.toISOString(), ...patch }, ...items];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		items = items.filter((s) => s.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('st.title')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('st.title')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('st.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.1fr_1.3fr_1fr]">
	<Mini title={t('st.strip.inkLevel')}><HBars items={inkByColor} ariaLabel={t('st.strip.inkLevel')} /></Mini>
	<Mini title={t('st.strip.value')}><Donut data={valueByCat} center="{totalValue} jt" ariaLabel={t('st.strip.value')} size={112} /></Mini>
	<Mini title={t('st.strip.low')} class="md:col-span-2 xl:col-span-1">
		<p class="font-display tnum text-[1.8rem] leading-tight font-semibold text-bad">{lowItems.length}</p>
		<p class="text-xs text-muted">{t('st.strip.lowCount', { n: lowItems.length })}</p>
		<ul class="mt-2 grid grid-cols-1 gap-1 text-sm">
			{#each lowItems.slice(0, 3) as s (s.id)}
				<li class="flex justify-between gap-3 border-t border-line pt-1"><span class="min-w-0 truncate">{s.name}</span><span class="tnum shrink-0 font-semibold">{s.stock}/{s.min}</span></li>
			{/each}
		</ul>
	</Mini>
</div>

<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'name']} searchPlaceholder={t('st.search')}>
		{#snippet toolbar()}
			<Select bind:value={cat} options={catOptions} aria-label={t('st.filterCat')} class="w-48" />
		{/snippet}
		{#snippet cell(row, col)}
			{#if col.key === 'name'}
				<span class="flex items-center gap-2">
					{#if row.color}<span class="size-3 shrink-0 border border-fg/40" style="background:{{ K: 'var(--ink-k)', C: 'var(--ink-c)', M: 'var(--ink-m)', Y: 'var(--ink-y)' }[/** @type {'K'} */ (row.color)]}"></span>{/if}
					<span class="font-medium">{row.name}</span>
				</span>
			{:else if col.key === 'cat'}
				{t(`st.cat.${row.cat}`)}
			{:else if col.key === 'stock'}
				<span class="tnum font-semibold">{row.stock}</span> <span class="text-xs text-muted">{row.unit}</span>
			{:else if col.key === 'min'}
				<span class="tnum text-muted">{row.min}</span>
			{:else if col.key === 'state'}
				<Badge tone={tone[row.state]}>{t(`st.state.${row.state}`)}</Badge>
			{:else if col.key === 'price'}
				<span class="tnum whitespace-nowrap">{formatRupiah(row.price)}</span>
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

<Modal bind:open title={editingId ? t('st.edit') : t('st.add')}>
	<form id="st-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<Input label={t('st.f.name')} bind:value={form.name} required error={errors.name} />
		<Select label={t('st.f.cat')} bind:value={form.cat} options={STOCK_CATS.map((c) => ({ value: c, label: t(`st.cat.${c}`) }))} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<Input label={t('st.f.stock')} type="number" min="0" bind:value={form.stock} required error={errors.stock} />
			<Input label={t('st.f.min')} type="number" min="0" bind:value={form.min} />
			<Input label={t('st.f.price')} type="number" min="0" step="1000" bind:value={form.price} required error={errors.price} />
		</div>
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="st-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open={confirmOpen} title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm text-muted">{t('confirm.deleteText', { item: deletingId ?? '' })}</p>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (confirmOpen = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={remove}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
