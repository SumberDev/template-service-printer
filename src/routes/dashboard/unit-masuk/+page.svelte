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
	import HBars from '$lib/charts/HBars.svelte';
	import Heat from '$lib/charts/Heat.svelte';
	import { makeUnits, makeHeat, UNIT_STATUSES, COMPLAINTS, KINDS, TECHS } from '$lib/data/printer.js';
	import { REF_DATE } from '$lib/data/dummy.js';
	import { formatRupiah, formatDate } from '$lib/utils/format.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { i18n, t } from '$lib/i18n/index.svelte.js';

	let units = $state(makeUnits());
	const heat = makeHeat();
	let status = $state('all');
	let kind = $state('all');
	let nextNo = 2447;

	/** @type {Record<string, 'neutral'|'info'|'warning'|'primary'|'success'>} */
	const tone = { diterima: 'neutral', diagnosa: 'info', tungguPart: 'warning', dikerjakan: 'primary', siap: 'success', diambil: 'neutral' };
	const statusColor = { diterima: 'var(--muted)', diagnosa: 'var(--ink-c)', tungguPart: 'var(--warn)', dikerjakan: 'var(--ink-y)', siap: 'var(--ok)', diambil: 'var(--line)' };

	const rows = $derived(units.filter((u) => (status === 'all' || u.status === status) && (kind === 'all' || u.kind === kind)));
	const counts = $derived(UNIT_STATUSES.map((s) => ({ label: t(`ustatus.${s}`), value: units.filter((u) => u.status === s).length, color: /** @type {any} */ (statusColor)[s] })));
	const topComplaints = $derived(
		COMPLAINTS.map((c) => ({ label: t(`complaint.${c}`), value: units.filter((u) => u.complaint === c).length }))
			.sort((a, b) => b.value - a.value)
			.slice(0, 4)
	);
	const days = $derived([0, 1, 2, 3, 4, 5].map((d) => t(`dash.days.${d}`)));
	const old = $derived(units.filter((u) => u.status !== 'diambil' && u.age > 5).length);

	const statusOptions = $derived([{ value: 'all', label: t('um.allStatus') }, ...UNIT_STATUSES.map((s) => ({ value: s, label: t(`ustatus.${s}`) }))]);
	const kindOptions = $derived([{ value: 'all', label: t('table.all') }, ...KINDS.map((k) => ({ value: k, label: t(`kind.${k}`) }))]);
	const columns = $derived([
		{ key: 'id', label: t('um.col.id'), sortable: true },
		{ key: 'customer', label: t('um.col.customer'), sortable: true },
		{ key: 'model', label: t('um.col.model'), hideBelow: /** @type {const} */ ('md') },
		{ key: 'complaint', label: t('um.col.complaint'), hideBelow: /** @type {const} */ ('lg') },
		{ key: 'status', label: t('um.col.status'), sortable: true },
		{ key: 'desk', label: t('um.col.desk'), sortable: true, hideBelow: /** @type {const} */ ('lg'), align: /** @type {const} */ ('center') },
		{ key: 'estimate', label: t('um.col.estimate'), sortable: true, align: /** @type {const} */ ('right') },
		{ key: 'receivedAt', label: t('um.col.received'), sortable: true, hideBelow: /** @type {const} */ ('md') }
	]);

	let open = $state(false);
	let confirmOpen = $state(false);
	let editingId = $state(/** @type {string | null} */ (null));
	let deletingId = $state(/** @type {string | null} */ (null));
	const blank = () => ({ customer: '', phone: '', kind: 'inkjet', complaint: 'jam', accessories: '', estimate: '', status: 'diterima', desk: '1' });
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
		form = { customer: r.customer, phone: r.phone, kind: r.kind, complaint: r.complaint, accessories: r.accessories, estimate: String(r.estimate), status: r.status, desk: String(r.desk) };
		errors = {};
		open = true;
	}
	function save() {
		errors = {};
		if (form.customer.trim().length < 2) errors.customer = t('validation.required');
		if (!/^08[\d\- ]{8,14}$/.test(form.phone.trim())) errors.phone = t('validation.phone');
		const est = Number(form.estimate);
		if (!Number.isFinite(est) || est <= 0) errors.estimate = t('validation.positive');
		if (Object.keys(errors).length) return;
		const patch = { customer: form.customer.trim(), phone: form.phone.trim(), kind: form.kind, complaint: form.complaint, accessories: form.accessories || 'tanpa kelengkapan', estimate: est, status: form.status, desk: Number(form.desk) };
		if (editingId) {
			units = units.map((u) => (u.id === editingId ? { ...u, ...patch } : u));
			toast.success(t('toast.updated'));
		} else {
			units = [{ id: `UM-${nextNo++}`, model: t(`kind.${form.kind}`), tech: TECHS[0], receivedAt: REF_DATE.toISOString(), age: 0, ...patch }, ...units];
			toast.success(t('toast.created'));
		}
		open = false;
	}
	function remove() {
		units = units.filter((u) => u.id !== deletingId);
		confirmOpen = false;
		toast.success(t('toast.deleted'));
	}
</script>

<svelte:head><title>{t('um.title')} · {t('brand.name')}</title></svelte:head>

<PageHeader title={t('um.title')}>
	{#snippet actions()}
		<Button data-testid="open-modal" onclick={openNew}><Plus class="size-4" aria-hidden="true" />{t('um.add')}</Button>
	{/snippet}
</PageHeader>

<div class="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.3fr_1.2fr_1fr]">
	<Mini title={t('um.strip.status')}><StatusBar segments={counts} ariaLabel={t('um.strip.status')} /></Mini>
	<Mini title={t('um.strip.busy')}><Heat matrix={heat} rowLabels={days} ariaLabel={t('um.strip.busy')} /></Mini>
	<Mini title={t('um.strip.complaints')} class="md:col-span-2 xl:col-span-1">
		<HBars items={topComplaints} ariaLabel={t('um.strip.complaints')} />
		<p class="mt-3 border-t border-line pt-2 text-xs text-muted">{t('um.strip.old')}: <strong class="tnum text-fg">{old}</strong></p>
	</Mini>
</div>

<Card>
	<DataTable {rows} {columns} searchKeys={['id', 'customer', 'model', 'phone']} searchPlaceholder={t('um.search')}>
		{#snippet toolbar()}
			<Select bind:value={status} options={statusOptions} aria-label={t('um.filterStatus')} class="w-44" />
			<Select bind:value={kind} options={kindOptions} aria-label={t('um.filterKind')} class="w-36" />
		{/snippet}
		{#snippet cell(row, col)}
			{#if col.key === 'id'}
				<span class="tnum text-xs font-bold">{row.id}</span>
			{:else if col.key === 'customer'}
				<span class="block font-medium whitespace-nowrap">{row.customer}</span>
				<span class="tnum block text-xs whitespace-nowrap text-muted">{row.phone}</span>
			{:else if col.key === 'model'}
				<span class="block">{row.model}</span>
				<span class="block text-xs text-muted">{t(`kind.${row.kind}`)}</span>
			{:else if col.key === 'complaint'}
				{t(`complaint.${row.complaint}`)}
			{:else if col.key === 'status'}
				<Badge tone={tone[row.status]}>{t(`ustatus.${row.status}`)}</Badge>
			{:else if col.key === 'desk'}
				<span class="tnum">M{row.desk}</span>
			{:else if col.key === 'estimate'}
				<span class="tnum font-semibold whitespace-nowrap">{formatRupiah(row.estimate)}</span>
			{:else if col.key === 'receivedAt'}
				<span class="whitespace-nowrap text-muted">{formatDate(row.receivedAt, 'medium', i18n.intl)}</span>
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

<Modal bind:open title={editingId ? t('um.edit') : t('um.add')}>
	<form id="um-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); save(); }} novalidate>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Input label={t('um.f.customer')} bind:value={form.customer} required error={errors.customer} />
			<Input label={t('um.f.phone')} type="tel" bind:value={form.phone} required error={errors.phone} placeholder="0812-5550-0142" />
		</div>
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
			<Select label={t('um.f.kind')} bind:value={form.kind} options={KINDS.map((k) => ({ value: k, label: t(`kind.${k}`) }))} />
			<Select label={t('um.f.complaint')} bind:value={form.complaint} options={COMPLAINTS.map((c) => ({ value: c, label: t(`complaint.${c}`) }))} />
		</div>
		<Input label={t('um.f.accessories')} bind:value={form.accessories} hint={t('um.accHint')} />
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
			<Input label={t('um.f.estimate')} type="number" min="0" step="5000" bind:value={form.estimate} required error={errors.estimate} />
			<Select label={t('um.f.status')} bind:value={form.status} options={UNIT_STATUSES.map((s) => ({ value: s, label: t(`ustatus.${s}`) }))} />
			<Select label={t('um.f.desk')} bind:value={form.desk} options={[1, 2, 3, 4, 5].map((d) => ({ value: String(d), label: `M${d}` }))} />
		</div>
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="um-form">{t('action.save')}</Button>
	{/snippet}
</Modal>

<Modal bind:open={confirmOpen} title={t('confirm.deleteTitle')} size="sm">
	<p class="text-sm text-muted">{t('confirm.deleteText', { item: deletingId ?? '' })}</p>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (confirmOpen = false)}>{t('action.cancel')}</Button>
		<Button variant="danger" onclick={remove}>{t('action.delete')}</Button>
	{/snippet}
</Modal>
