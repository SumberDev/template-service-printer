<script>
	/** Judul halaman dashboard + aksi. <PageHeader title={t('action.save')} description={t('action.save')}>{#snippet actions()}...{/snippet}</PageHeader> */
	/** @type {{ title: string, description?: string, actions?: import('svelte').Snippet }} */
	let { title, description, actions } = $props();
</script>

<div class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
	<div class="min-w-0">
		<h1 class="text-2xl font-bold tracking-tight text-fg sm:text-[1.75rem]">{title}</h1>
		{#if description}<p class="mt-1 text-sm text-muted">{description}</p>{/if}
	</div>
	{#if actions}<div class="flex flex-wrap items-center gap-2">{@render actions()}</div>{/if}
</div>
