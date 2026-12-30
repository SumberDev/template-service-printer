<script>
	import { goto } from '$app/navigation';
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import Checkbox from '$lib/components/Checkbox.svelte';
	import { toast } from '$lib/stores/toast.svelte.js';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let email = $state('wiryo@printerwaras.example');
	let password = $state('rahasia123');
	let remember = $state(true);
	let loading = $state(false);
	let errors = $state(/** @type {Record<string, string>} */ ({}));

	/** @param {SubmitEvent} e */
	async function submit(e) {
		e.preventDefault();
		errors = {};
		if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = t('validation.email');
		if (password.length < 6) errors.password = t('validation.minPassword', { min: 6 });
		if (Object.keys(errors).length) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 500));
		loading = false;
		toast.success(t('auth.login.success'));
		goto(link('/dashboard'));
	}
</script>

<svelte:head>
	<title>{t('meta.loginTitle')}</title>
	<meta name="description" content={t('meta.loginDesc')} />
</svelte:head>

<h1 class="text-[clamp(2.1rem,6vw,3rem)] text-balance">{t('auth.login.hello')}</h1>
<p class="mt-3 text-muted">{t('auth.login.sub')}</p>

<form class="mt-8 grid grid-cols-1 gap-5" onsubmit={submit} novalidate>
	<Input variant="line" label={t('form.email')} type="email" bind:value={email} autocomplete="email" required error={errors.email} />
	<Input variant="line" label={t('form.password')} type="password" bind:value={password} autocomplete="current-password" required error={errors.password} />
	<div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
		<Checkbox bind:checked={remember} label={t('auth.login.remember')} class="min-h-11 items-center" />
		<a href={link('/forgot-password')} class="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline-offset-4 hover:underline">{t('auth.login.forgot')}</a>
	</div>
	<Button type="submit" size="lg" block {loading}>{t('auth.login.submit')}</Button>
</form>

<p class="mt-8 text-sm text-muted">
	{t('auth.login.noAccount')}
	<a href={link('/register')} class="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">{t('auth.login.register')}</a>
</p>
