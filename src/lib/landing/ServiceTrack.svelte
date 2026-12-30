<script>
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Illus from '$lib/components/Illus.svelte';
	import Photo from '$lib/components/Photo.svelte';
	import { t, tm } from '$lib/i18n/index.svelte.js';

	/** @type {{ t: string, when: string, text: string, price: string, time: string, alt: string }[]} */
	const items = $derived(tm('landing.svcs.items'));
	/** Seni tiap panel: ilustrasi atau foto. */
	const art = [
		{ kind: 'inkjet' },
		{ kind: 'head' },
		{ kind: 'pad' },
		{ kind: 'bottles' },
		{ photo: 'foto-04' },
		{ photo: 'foto-06' }
	];

	/** @type {HTMLElement | undefined} */
	let track = $state();
	let index = $state(0);
	let dragging = $state(false);
	let startX = 0;
	let startLeft = 0;
	let moved = 0;

	function step() {
		const li = track?.querySelector('li');
		return li ? li.getBoundingClientRect().width + 16 : 320;
	}
	function onScroll() {
		if (!track) return;
		index = Math.min(items.length - 1, Math.max(0, Math.round(track.scrollLeft / step())));
	}
	/** @param {number} dir */
	function go(dir) {
		track?.scrollBy({ left: dir * step(), behavior: 'smooth' });
	}
	/** @param {KeyboardEvent} e */
	function onKey(e) {
		if (e.key === 'ArrowRight') (e.preventDefault(), go(1));
		else if (e.key === 'ArrowLeft') (e.preventDefault(), go(-1));
	}
	/** @param {PointerEvent} e */
	function down(e) {
		if (e.pointerType !== 'mouse' || !track) return;
		dragging = true;
		moved = 0;
		startX = e.clientX;
		startLeft = track.scrollLeft;
		track.setPointerCapture(e.pointerId);
	}
	/** @param {PointerEvent} e */
	function move(e) {
		if (!dragging || !track) return;
		moved = e.clientX - startX;
		track.scrollLeft = startLeft - moved;
	}
	function up() {
		dragging = false;
	}
</script>

<section id="layanan" class="bg-page py-14 lg:py-20" aria-labelledby="svc-title">
	<div class="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8">
		<div class="max-w-[60ch]">
			<h2 id="svc-title" class="text-[clamp(1.6rem,3vw,2.4rem)]">{t('landing.svcs.title')}</h2>
			<p class="mt-3 text-muted">{t('landing.svcs.lead')}</p>
		</div>
		<div class="flex items-center gap-3">
			<p class="tnum text-sm font-semibold" aria-live="polite">{index + 1} / {items.length}</p>
			<div class="h-1.5 w-24 border border-line bg-surface-2" aria-hidden="true"><div class="h-full bg-ink-m transition-[width] duration-300" style="width:{((index + 1) / items.length) * 100}%"></div></div>
			<button type="button" class="grid size-11 place-items-center border border-fg/70 hover:bg-surface-2 disabled:opacity-40" aria-label={t('a11y.prev')} disabled={index === 0} onclick={() => go(-1)}><ChevronLeft class="size-5" aria-hidden="true" /></button>
			<button type="button" class="grid size-11 place-items-center border border-fg/70 hover:bg-surface-2 disabled:opacity-40" aria-label={t('a11y.next')} disabled={index >= items.length - 1} onclick={() => go(1)}><ChevronRight class="size-5" aria-hidden="true" /></button>
		</div>
	</div>

	<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
	<div
		bind:this={track}
		role="region"
		tabindex="0"
		aria-label={t('a11y.track')}
		class="mt-8 flex gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] sm:px-6 lg:px-[max(2rem,calc((100vw-1240px)/2+2rem))] {dragging ? 'cursor-grabbing select-none' : 'cursor-grab snap-x snap-mandatory'} scroll-smooth"
		style="scroll-padding-inline: max(1rem, calc((100vw - 1240px) / 2 + 2rem));"
		onscroll={onScroll}
		onkeydown={onKey}
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
	>
		<ul class="contents">
			{#each items as it, i (i)}
				<li class="flex w-[min(82vw,340px)] shrink-0 snap-start flex-col border-2 border-[var(--shadow-ink)] bg-surface">
					<div class="crop relative aspect-[4/3] overflow-hidden border-b-2 border-[var(--shadow-ink)] text-on-wall" style="--tick: var(--on-wall)">
						{#if art[i].photo}
							<Photo id={/** @type {any} */ (art[i].photo)} alt={it.alt} sizes="340px" class="size-full object-cover" />
						{:else}
							<Illus kind={/** @type {any} */ (art[i].kind)} label={it.alt} class="size-full" />
						{/if}
					</div>
					<div class="flex flex-1 flex-col p-4">
						<h3 class="text-[1.3rem]">{it.t}</h3>
						<p class="mt-2 text-[0.95rem] font-semibold">{it.when}</p>
						<p class="mt-2 flex-1 text-[0.95rem] text-muted">{it.text}</p>
						<p class="tnum mt-4 flex items-baseline justify-between gap-3 border-t-2 border-dashed border-line pt-3 text-sm">
							<span><span class="text-muted">{t('landing.svcs.from')}</span> <strong class="text-base">{it.price}</strong></span>
							<span class="text-right text-muted">{it.time}</span>
						</p>
					</div>
				</li>
			{/each}
		</ul>
		<div class="w-4 shrink-0 lg:w-8" aria-hidden="true"></div>
	</div>
</section>
