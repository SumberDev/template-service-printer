<script>
	/** Foto dengan srcset 800/1280, rasio asli, lazy bila bukan layar pertama. */
	import { asset } from '$lib/utils/paths.js';
	import { PHOTOS } from '$lib/data/photos.js';

	/** @type {{ id: 'foto-04'|'foto-06'|'foto-08', alt: string, sizes?: string, eager?: boolean, class?: string, style?: string }} */
	let { id, alt, sizes = '(min-width: 1024px) 400px, 90vw', eager = false, class: klass = '', style = '' } = $props();
	const p = $derived(PHOTOS[id]);
</script>

<img
	src={asset(`/photos/${id}.webp`)}
	srcset="{asset(`/photos/${id}-800.webp`)} 800w, {asset(`/photos/${id}.webp`)} 1280w"
	{sizes}
	{alt}
	width={p.w}
	height={p.h}
	loading={eager ? 'eager' : 'lazy'}
	decoding="async"
	class="photo {klass}"
	{style}
/>
