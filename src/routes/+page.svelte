<script>
	import SiteNav from '$lib/landing/SiteNav.svelte';
	import Hero from '$lib/landing/Hero.svelte';
	import ServiceTrack from '$lib/landing/ServiceTrack.svelte';
	import Tarif from '$lib/landing/Tarif.svelte';
	import Populer from '$lib/landing/Populer.svelte';
	import Galeri from '$lib/landing/Galeri.svelte';
	import Ulasan from '$lib/landing/Ulasan.svelte';
	import Faq from '$lib/landing/Faq.svelte';
	import Lokasi from '$lib/landing/Lokasi.svelte';
	import Footer from '$lib/landing/Footer.svelte';
	import OrderModal from '$lib/landing/OrderModal.svelte';
	import { t } from '$lib/i18n/index.svelte.js';

	let orderOpen = $state(false);
	const openOrder = () => (orderOpen = true);
</script>

<svelte:head>
	<title>{t('meta.title')}</title>
	<meta name="description" content={t('meta.description')} />
</svelte:head>

<a href="#main" class="sr-only z-[60] bg-primary px-4 py-2 text-primary-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{t('a11y.skipToContent')}</a>
<SiteNav onorder={openOrder} />
<main id="main">
	<Hero onorder={openOrder} />
	<ServiceTrack />
	<Tarif />
	<Populer />
	<Galeri />
	<Ulasan />
	<Faq />
	<Lokasi onorder={openOrder} />
</main>
<Footer />
<OrderModal bind:open={orderOpen} />
