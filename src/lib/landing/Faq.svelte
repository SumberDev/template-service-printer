<script>
	import Plus from '@lucide/svelte/icons/plus';
	import { t, tm } from '$lib/i18n/index.svelte.js';

	/** @type {{ q: string, a: string }[]} */
	const items = $derived(tm('landing.faq.items'));
</script>

<section id="faq" class="border-y-2 border-[var(--shadow-ink)] bg-surface-2 py-14 lg:py-20" aria-labelledby="faq-title">
	<div class="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
		<h2 id="faq-title" class="max-w-[18ch] text-[clamp(1.6rem,3vw,2.4rem)] lg:sticky lg:top-24 lg:col-span-4 lg:self-start">{t('landing.faq.title')}</h2>
		<div class="lg:col-span-8">
			{#each items as it, k (k)}
				<details class="group border-b-2 border-[var(--shadow-ink)] first:border-t-2">
					<summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1.05rem] font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
						<span>{it.q}</span>
						<Plus class="size-5 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true" />
					</summary>
					<p class="max-w-[62ch] pb-5 text-muted">{it.a}</p>
				</details>
			{/each}
		</div>
	</div>
</section>
