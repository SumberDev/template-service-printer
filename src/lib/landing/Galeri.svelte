<script>
	import { onMount } from 'svelte';
	import Photo from '$lib/components/Photo.svelte';
	import { t } from '$lib/i18n/index.svelte.js';

	/** Ubin jejak: foto + potongan (posisi objek) berbeda supaya terlihat beragam. */
	const tiles = [
		['foto-04', '30% 40%'], ['foto-06', '25% 50%'], ['foto-08', '20% 50%'], ['foto-04', '78% 55%'],
		['foto-06', '85% 35%'], ['foto-08', '75% 60%'], ['foto-04', '52% 30%'], ['foto-06', '48% 70%']
	];
	/** @type {HTMLElement | undefined} */
	let zone = $state();
	/** @type {HTMLElement[]} */
	let pool = [];
	let cursor = 0;
	let lastX = -999;
	let lastY = -999;

	/** @param {number} x @param {number} y */
	function spawn(x, y) {
		const el = pool[cursor++ % pool.length];
		if (!el) return;
		const rot = (cursor % 2 ? 1 : -1) * (3 + (cursor % 5));
		el.style.left = `${x - 70}px`;
		el.style.top = `${y - 90}px`;
		el.animate(
			[
				{ opacity: 0, transform: `translateY(12px) scale(0.8) rotate(${rot}deg)` },
				{ opacity: 1, transform: `translateY(0) scale(1) rotate(${rot}deg)`, offset: 0.2 },
				{ opacity: 0, transform: `translateY(-16px) scale(0.9) rotate(${rot}deg)` }
			],
			{ duration: 1200, easing: 'ease-out' }
		);
	}

	onMount(() => {
		if (!zone) return;
		const host = zone;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
		pool = /** @type {HTMLElement[]} */ ([...host.querySelectorAll('[data-trail]')]);
		/** @param {PointerEvent} e */
		const onMove = (e) => {
			if (reduced.matches) return;
			const r = host.getBoundingClientRect();
			const x = e.clientX - r.left;
			const y = e.clientY - r.top;
			if (Math.hypot(x - lastX, y - lastY) < 120) return;
			lastX = x;
			lastY = y;
			spawn(x, y);
		};
		host.addEventListener('pointermove', onMove, { passive: true });

		// Layar sentuh: foto lewat sendiri pelan, hanya saat bagian ini terlihat.
		let timer = 0;
		let visible = false;
		const coarse = window.matchMedia('(pointer: coarse)');
		const io = new IntersectionObserver(([en]) => {
			visible = en.isIntersecting;
			clearInterval(timer);
			if (visible && coarse.matches && !reduced.matches) {
				timer = window.setInterval(() => {
					const r = host.getBoundingClientRect();
					spawn(r.width * (0.15 + ((cursor * 37) % 70) / 100), r.height * (0.3 + ((cursor * 53) % 40) / 100));
				}, 1100);
			}
		});
		io.observe(host);
		return () => {
			host.removeEventListener('pointermove', onMove);
			clearInterval(timer);
			io.disconnect();
		};
	});
</script>

<section id="bengkel" class="bg-blk-m text-on-blk" aria-labelledby="galeri-title">
	<div bind:this={zone} class="relative overflow-hidden">
		<div class="mx-auto max-w-[1240px] px-4 pt-14 pb-10 sm:px-6 lg:px-8 lg:pt-20 lg:pb-14">
			<h2 id="galeri-title" class="max-w-[16ch] text-[clamp(2rem,5vw,3.6rem)]">{t('landing.galeri.title')}</h2>
			<p class="mt-4 max-w-[52ch] text-on-blk">{t('landing.galeri.lead')}</p>
		</div>
		<div class="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
			{#each tiles as [id, pos], i (i)}
				<div data-trail class="absolute h-[180px] w-[140px] overflow-hidden border-2 border-[var(--on-blk)] bg-blk-k opacity-0 will-change-transform">
					<Photo id={/** @type {any} */ (id)} alt="" sizes="140px" class="size-full object-cover" style="object-position:{pos}" />
				</div>
			{/each}
		</div>
	</div>

	<div class="mx-auto grid max-w-[1240px] grid-cols-1 gap-5 px-4 pb-14 sm:px-6 lg:grid-cols-12 lg:items-end lg:px-8 lg:pb-20">
		<figure class="lg:col-span-5">
			<Photo id="foto-04" alt={t('landing.galeri.alt1')} sizes="(min-width: 1024px) 480px, 92vw" class="aspect-[4/3] w-full border-2 border-[var(--on-blk)] object-cover" />
			<figcaption class="mt-2 text-sm text-on-blk-muted">{t('landing.galeri.cap1')}</figcaption>
		</figure>
		<figure class="lg:col-span-4">
			<Photo id="foto-06" alt={t('landing.galeri.alt2')} sizes="(min-width: 1024px) 380px, 92vw" class="aspect-[4/5] w-full border-2 border-[var(--on-blk)] object-cover object-[30%_50%]" />
			<figcaption class="mt-2 text-sm text-on-blk-muted">{t('landing.galeri.cap2')}</figcaption>
		</figure>
		<figure class="lg:col-span-3">
			<Photo id="foto-08" alt={t('landing.galeri.alt3')} sizes="(min-width: 1024px) 290px, 92vw" class="aspect-[3/2] w-full border-2 border-[var(--on-blk)] object-cover lg:aspect-[4/5]" />
			<figcaption class="mt-2 text-sm text-on-blk-muted">{t('landing.galeri.cap3')}</figcaption>
		</figure>
	</div>
</section>
