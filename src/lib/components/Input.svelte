<script>
	/**
	 * Input teks berlabel. <Input label={t('action.save')} type="email" bind:value={email} required />
	 * Mendukung: hint, error, ikon kiri (komponen lucide), type password (dengan tombol lihat).
	 */
	import Eye from '@lucide/svelte/icons/eye';
	import EyeOff from '@lucide/svelte/icons/eye-off';
	import { t } from '$lib/i18n/index.svelte.js';

	/** @type {{ variant?: 'box'|'line', label?: string, value?: any, type?: string, id?: string, hint?: string, error?: string, icon?: any, class?: string, inputClass?: string, [key: string]: any }} */
	let {
		label,
		value = $bindable(''),
		type = 'text',
		id: idProp,
		hint,
		error,
		icon: Icon,
		variant = 'box',
		class: klass = '',
		inputClass = '',
		...rest
	} = $props();
	const uid = $props.id();
	const id = $derived(idProp ?? uid);

	let reveal = $state(false);
	const actualType = $derived(type === 'password' && reveal ? 'text' : type);
	const describedBy = $derived(error ? `${id}-error` : hint ? `${id}-hint` : undefined);
</script>

<div class="flex flex-col gap-1.5 {klass}">
	{#if label}
		<label for={id} class="text-sm font-medium text-fg">
			{label}{#if rest.required}<span class="text-bad" aria-hidden="true"> *</span>{/if}
		</label>
	{/if}
	<div class="relative">
		{#if Icon}
			<Icon class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
		{/if}
		<input
			{id}
			type={actualType}
			bind:value
			aria-invalid={error ? 'true' : undefined}
			aria-describedby={describedBy}
			class="w-full min-w-0 text-fg placeholder:text-muted/70 transition outline-none disabled:opacity-60 {variant === 'line'
				? 'h-12 rounded-none border-0 border-b-2 bg-transparent px-0 text-lg focus:border-accent'
				: 'h-11 rounded-[2px] border bg-surface px-3 text-sm focus:border-accent focus:ring-4 focus:ring-accent/20'} {error
				? 'border-bad'
				: variant === 'line' ? 'border-fg/70' : 'border-line'} {Icon ? 'pl-9' : ''} {type === 'password' ? 'pr-10' : ''} {inputClass}"
			{...rest}
		/>
		{#if type === 'password'}
			<button
				type="button"
				class="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-[2px] text-muted hover:bg-surface-2 hover:text-fg"
				aria-label={reveal ? t('form.hidePassword') : t('form.showPassword')}
				aria-pressed={reveal}
				onclick={() => (reveal = !reveal)}
			>
				{#if reveal}<EyeOff class="size-4" aria-hidden="true" />{:else}<Eye class="size-4" aria-hidden="true" />{/if}
			</button>
		{/if}
	</div>
	{#if error}
		<p id="{id}-error" class="text-xs text-bad">{error}</p>
	{:else if hint}
		<p id="{id}-hint" class="text-xs text-muted">{hint}</p>
	{/if}
</div>
