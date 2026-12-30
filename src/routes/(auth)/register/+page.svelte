<script>
	import { goto } from '$app/navigation';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let form = $state({ name: '', email: '', password: '' });
	let agree = $state(false);
	let loading = $state(false);
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	/** @param {SubmitEvent} e */
	async function submit(e) {
		e.preventDefault();
		errors = {};
		if (form.name.trim().length < 3) errors.name = t('validation.required');
		if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = t('validation.email');
		if (form.password.length < 8) errors.password = t('validation.minPassword', { min: 8 });
		if (!agree) errors.agree = t('validation.agree');
		if (Object.keys(errors).length) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 600));
		loading = false;
		toast.success(t('auth.register.success'));
		goto(link('/login'));
	}
</script>

<svelte:head>
	<title>{t('meta.registerTitle')}</title>
	<meta name="description" content={t('meta.registerDesc')} />
</svelte:head>

<h1 class="text-[clamp(2.1rem,6vw,3rem)] text-balance">{t('auth.register.hello')}</h1>
<p class="mt-3 text-muted">{t('auth.register.sub')}</p>

<form class="mt-8 grid grid-cols-1 gap-5" onsubmit={submit} novalidate>
	<Input variant="line" label={t('form.fullName')} bind:value={form.name} autocomplete="name" required error={errors.name} />
	<Input variant="line" label={t('form.email')} type="email" bind:value={form.email} autocomplete="email" required error={errors.email} />
	<Input variant="line" label={t('form.password')} type="password" bind:value={form.password} autocomplete="new-password" required error={errors.password} hint={t('auth.register.hint')} />
	<div>
		<Checkbox bind:checked={agree} label={t('auth.register.agree')} class="min-h-11" />
		{#if errors.agree}<p class="text-xs text-bad">{errors.agree}</p>{/if}
	</div>
	<Button type="submit" size="lg" block {loading}>{t('auth.register.submit')}</Button>
</form>

<p class="mt-8 text-sm text-muted">
	{t('auth.register.have')}
	<a href={link('/login')} class="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">{t('auth.register.login')}</a>
</p>
