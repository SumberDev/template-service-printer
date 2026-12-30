<script>
	import Modal from '$lib/components/Modal.svelte';
	import Input from '$lib/components/Input.svelte';
	import Select from '$lib/components/Select.svelte';
	import Textarea from '$lib/components/Textarea.svelte';
	import Button from '$lib/components/Button.svelte';
	import { order } from '$lib/stores/order.svelte.js';
	import { quote } from '$lib/data/pricing.js';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { formatRupiah } from '$lib/utils/format.js';

	/** @type {{ open: boolean }} */
	let { open = $bindable(false) } = $props();
	const q = $derived(quote(order));
	let name = $state('');
	let phone = $state('');
	let slot = $state('sore');
	let notes = $state('');
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	function submit() {
		errors = {};
		if (name.trim().length < 2) errors.name = t('validation.required');
		if (!/^(\+62|0)8[\d\- ]{7,14}$/.test(phone.trim())) errors.phone = t('validation.phone');
		if (Object.keys(errors).length) return;
		toast.success(t('landing.order.done'));
		open = false;
		name = phone = notes = '';
	}
</script>

<Modal bind:open title={t('landing.order.title')} description={t('landing.order.lead')}>
	<div class="mb-4 border border-line bg-surface-2 p-3 text-sm">
		<p class="font-semibold">{t('landing.order.summary')}</p>
		<p class="mt-1">{t(`svc.${order.service}.${order.type}`)} · {t(`kind.${order.type}`)} · {t('landing.order.units', { n: order.units })}</p>
		<p class="tnum mt-1 font-semibold">{formatRupiah(q.total)}</p>
	</div>
	<form id="order-form" class="grid grid-cols-1 gap-4" onsubmit={(e) => { e.preventDefault(); submit(); }} novalidate>
		<Input label={t('form.name')} bind:value={name} autocomplete="name" required error={errors.name} />
		<Input label={t('form.phone')} type="tel" bind:value={phone} autocomplete="tel" placeholder="0812-5550-0142" required error={errors.phone} />
		<Select
			label={t('landing.order.when')}
			bind:value={slot}
			options={['sore', 'pagi', 'besokSore', 'sabtu'].map((s) => ({ value: s, label: t(`slot.${s}`) }))}
		/>
		<Textarea label={t('form.notes')} bind:value={notes} rows={3} placeholder={t('landing.order.notesPh')} />
	</form>
	{#snippet footer()}
		<Button variant="outline" onclick={() => (open = false)}>{t('action.cancel')}</Button>
		<Button type="submit" form="order-form">{t('landing.order.submit')}</Button>
	{/snippet}
</Modal>
