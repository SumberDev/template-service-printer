<script>
	/** Kotak ringkasan kecil di atas daftar. */
	/** @type {{ title: string, class?: string, children?: import('svelte').Snippet }} */
	let { title, class: klass = '', children } = $props();
</script>

<section class="min-w-0 border-2 border-[var(--shadow-ink)] bg-surface p-4 {klass}">
	<h2 class="mb-3 font-sans text-[0.8rem] leading-tight font-semibold text-muted" style="font-family:var(--font-sans)">{title}</h2>
	{@render children?.()}
</section>
