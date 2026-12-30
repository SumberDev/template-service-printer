<script>
	import Button from '$lib/components/Button.svelte';
	import Input from '$lib/components/Input.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';

	let email = $state('');
	let sent = $state(false);
	let loading = $state(false);
	let error = $state('');

	/** @param {SubmitEvent} e */
	async function submit(e) {
		e.preventDefault();
		error = /^\S+@\S+\.\S+$/.test(email) ? '' : t('validation.email');
		if (error) return;
		loading = true;
		await new Promise((r) => setTimeout(r, 500));
		loading = false;
		sent = true;
	}
</script>

<svelte:head>
	<title>{t('meta.forgotTitle')}</title>
	<meta name="description" content={t('meta.forgotDesc')} />
</svelte:head>

{#if sent}
	<h1 class="text-[clamp(2.1rem,6vw,3rem)] text-balance">{t('auth.forgot.sentTitle')}</h1>
	<p class="mt-3 text-muted" role="status">{t('auth.forgot.sentText', { email })}</p>
	<Button href={link('/login')} variant="outline" size="lg" block class="mt-8">{t('auth.forgot.back')}</Button>
{:else}
	<h1 class="text-[clamp(2.1rem,6vw,3rem)] text-balance">{t('auth.forgot.hello')}</h1>
	<p class="mt-3 text-muted">{t('auth.forgot.sub')}</p>
	<form class="mt-8 grid grid-cols-1 gap-5" onsubmit={submit} novalidate>
		<Input variant="line" label={t('form.email')} type="email" bind:value={email} autocomplete="email" required {error} />
		<Button type="submit" size="lg" block {loading}>{t('auth.forgot.submit')}</Button>
	</form>
	<a href={link('/login')} class="mt-6 inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">{t('auth.forgot.back')}</a>
{/if}
