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
	import StatusBar from '$lib/charts/StatusBar.svelte';
	import Spark from '$lib/charts/Spark.svelte';
	import HBars from '$lib/charts/HBars.svelte';
	import { makeContracts, ORG_TYPES, BILL_STATUSES } from '$lib/data/printer.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah, formatDate } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	let list = $state(makeContracts());
	let status = $state('all');
	let nextNo = 27;
	/** @type {Record<string, 'success'|'info'|'danger'>} */
	const tone = { lunas: 'success', tertagih: 'info', terlambat: 'danger' };
	const colors = { lunas: 'var(--ok)', tertagih: 'var(--ink-c)', terlambat: 'var(--bad)' };

	const rows = $derived(status === 'all' ? list : list.filter((c) => c.status === status));
	const mrr = $derived(list.reduce((s, c) => s + c.monthly, 0));
	const segs = $derived(BILL_STATUSES.map((s) => ({ label: t(`kk.bill.${s}`), value: list.filter((c) => c.status === s).length, color: /** @type {any} */ (colors)[s] })));
	const weeks = $derived(
		[1, 2, 3, 4].map((w) => ({
			label: t('kk.weekN', { n: w }),
			value: list.filter((c) => {
				const days = (new Date(c.nextVisit).getTime() - REF_DATE.getTime()) / 86400000;
				return days > (w - 1) * 7 && days <= w * 7;
			}).length
		}))
	);
	const tonerDue = $derived(list.filter((c) => c.tonerDue).length);

	const statusOptions = $derived([{ value: 'all', label: t('kk.allStatus') }, ...BILL_STATUSES.map((s) => ({ value: s, label: t(`kk.bill.${s}`) }))]);
	const columns = $derived([
		{ key: 'name', label: t('kk.col.name'), sortable: true },
		{ key: 'type', label: t('kk.col.type'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'printers', label: t('kk.col.printers'), sortable: true, align: /** @type {const} */ ('center') },
		{ key: 'visitsPerMonth', label: t('kk.col.visits'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'nextVisit', label: t('kk.col.next'), sortable: true, hideBelow: /** @type {const} */ ('md') },
		{ key: 'status', label: t('kk.col.status'), sortable: true },
		{ key: 'monthly', label: t('kk.col.monthly'), sortable: true, align: /** @type {const} */ ('right') }
	]);

	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state(/** @type {string | null} */ (null));
	const blank = () => ({ name: '', type: 'kantor', contact: '', phone: '', printers: '2', visits: '1', monthly: '', status: 'tertagih' });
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
		form = { name: r.name, type: r.type, contact: r.contact, phone: r.phone, printers: String(r.printers), visits: String(r.visitsPerMonth), monthly: String(r.monthly), status: r.status };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.name.trim().length < 2) errors.name = t('validation.required');
		if (!/^08[\d\- ]{8,14}$/.test(form.phone.trim())) errors.phone = t('validation.phone');
		const pr = Number(form.printers);
		if (!Number.isInteger(pr) || pr < 1) errors.printers = t('validation.positive');
		const mo = Number(form.monthly);
		if (!Number.isFinite(mo) || mo <= 0) errors.monthly = t('validation.positive');
		if (Object.keys(errors).length) return;
		const patch = { name: form.name.trim(), type: form.type, contact: form.contact.trim(), phone: form.phone.trim(), printers: pr, visitsPerMonth: Number(form.visits), monthly: mo, status: form.status };
		if (editingId) {
			list = list.map((c) => (c.id === editingId ? { ...c, ...patch } : c));
			toast.success(t('toast.updated'));
		} else {
			list = [{ id: `KK-${String(nextNo++).padStart(3, '0')}`, nextVisit: new Date(REF_DATE.getTime() + 7 * 86400000).toISOString(), tonerDue: false, since: 2026, ...patch }, ...list];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		list = list.filter((c) => c.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('kk.title')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('kk.title')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('kk.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1fr_1.1fr_1.1fr]">
	<Mini title={t('kk.strip.mrr')}>
		<div class="flex items-center justify-between gap-3">
			<p class="font-display tnum text-[1.8rem] leading-tight font-semibold">{formatRupiah(mrr)}</p>
			<Spark data={[18.2, 18.9, 19.4, 19.1, 20.3, 21.2, mrr / 1000000]} color="var(--ink-k)" />
		</div>
		<p class="mt-2 text-xs text-muted">{t('kk.strip.toner')}: <strong class="tnum text-fg">{tonerDue}</strong></p>
	</Mini>
	<Mini title={t('kk.strip.status')}><StatusBar segments={segs} ariaLabel={t('kk.strip.status')} /></Mini>
	<Mini title={t('kk.strip.week')} class="md:col-span-2 xl:col-span-1"><HBars items={weeks.map((w) => ({ ...w, color: 'var(--ink-c)' }))} ariaLabel={t('kk.strip.week')} /></Mini>
</div>

<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'name', 'contact']} searchPlaceholder={t('kk.search')}>
		{#snippet toolbar()}
			<Select bind:value={status} options={statusOptions} aria-label={t('kk.filterStatus')} class="w-48" />
		{/snippet}
		{#snippet cell(row, col)}
			{#if col.key === 'name'}
				<span class="block font-medium">{row.name}</span>
				<span class="block text-xs text-muted">{row.contact} · {row.phone}</span>
			{:else if col.key === 'type'}
				{t(`kk.org.${row.type}`)}
			{:else if col.key === 'printers'}
				<span class="tnum font-semibold">{row.printers}</span>
			{:else if col.key === 'visitsPerMonth'}
				<span class="text-muted">{t('kk.visitsN', { n: row.visitsPerMonth })}</span>
			{:else if col.key === 'nextVisit'}
				<span class="tnum whitespace-nowrap">{formatDate(row.nextVisit, 'medium', i18n.intl)}</span>
			{:else if col.key === 'status'}
				<Badge tone={tone[row.status]}>{t(`kk.bill.${row.status}`)}</Badge>
			{:else if col.key === 'monthly'}
				<span class="tnum font-semibold whitespace-nowrap">{formatRupiah(row.monthly)}</span>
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

<Modal bind:open title={editingId ? t('kk.edit') : t('kk.add')}>
	<form id="kk-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('kk.f.name')} bind:value={form.name} required error={errors.name} />
			<Select label={t('kk.f.type')} bind:value={form.type} options={ORG_TYPES.map((k) => ({ value: k, label: t(`kk.org.${k}`) }))} />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('kk.f.contact')} bind:value={form.contact} />
			<Input label={t('kk.f.phone')} type="tel" bind:value={form.phone} required error={errors.phone} placeholder="0812-5550-0142" />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<Input label={t('kk.f.printers')} type="number" min="1" bind:value={form.printers} error={errors.printers} />
			<Select label={t('kk.f.visits')} bind:value={form.visits} options={['1', '2', '4'].map((v) => ({ value: v, label: v }))} />
			<Select label={t('kk.f.status')} bind:value={form.status} options={BILL_STATUSES.map((s) => ({ value: s, label: t(`kk.bill.${s}`) }))} />
		</div>
		<Input label={t('kk.f.monthly')} type="number" min="0" step="5000" bind:value={form.monthly} required error={errors.monthly} />
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="kk-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open={confirmOpen} title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm text-muted">{t('confirm.deleteText', { item: deletingId ?? '' })}</p>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (confirmOpen = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={remove}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
