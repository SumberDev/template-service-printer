<script>
	import Logo from '$lib/layout/Logo.svelte';
	import { t } from '$lib/i18n/index.svelte.js';
	import { link } from '$lib/utils/paths.js';
</script>

<footer class="bg-blk-k text-on-blk">
	<div class="colorbar"></div>
	<div class="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 lg:px-8">
		<div class="md:col-span-5">
			<Logo tone="blk" />
			<p class="mt-3 max-w-[40ch] text-on-blk-muted">{t('landing.footer.about')}</p>
			<p class="mt-4 text-on-blk">{t('brand.tag')}</p>
		</div>
		<div class="text-sm md:col-span-4">
			<p>{t('landing.lokasi.address')}</p>
			<p class="tnum mt-2 text-on-blk-muted">0341-555-0142 · 0812-5550-0142</p>
			<p class="mt-2 text-on-blk-muted">{t('landing.footer.social')}</p>
		</div>
		<div class="text-sm md:col-span-3">
			<ul class="grid grid-cols-1 gap-0.5">
				<li><a href="#layanan" class="inline-flex min-h-9 min-w-11 items-center hover:underline">{t('landing.nav.layanan')}</a></li>
				<li><a href="#tarif" class="inline-flex min-h-9 min-w-11 items-center hover:underline">{t('landing.nav.tarif')}</a></li>
				<li><a href="#lokasi" class="inline-flex min-h-9 min-w-11 items-center hover:underline">{t('landing.nav.lokasi')}</a></li>
				<li><a href={link('/login')} class="inline-flex min-h-9 min-w-11 items-center text-on-blk-muted hover:underline">{t('landing.nav.staff')}</a></li>
			</ul>
		</div>
	</div>
	<div class="border-t border-on-blk-muted/40">
		<div class="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-on-blk-muted sm:px-6 lg:px-8">
			<p>{t('landing.footer.rights')}</p>
			<a href="https://sumberdev.com" class="inline-flex min-h-8 items-center underline-offset-4 hover:underline">{t('landing.footer.credit')}</a>
		</div>
	</div>
</footer>
