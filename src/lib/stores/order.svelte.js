import { quote } from '$lib/data/pricing.js';

/** Keadaan alat pesanan: dipakai hero (alat), adegan 3D, daftar populer, dan modal pesan. Tanpa import three. */
export const order = $state({
	type: 'inkjet',
	service: 'bersih',
	units: 1,
	pickup: false,
	/** Penanda hanya untuk memicu pembaruan adegan 3D. */
	rev: 0
});

export function bump() {
	order.rev += 1;
}

/** @param {Partial<{ type: string, service: string, units: number, pickup: boolean }>} patch */
export function setOrder(patch) {
	Object.assign(order, patch);
	order.rev += 1;
	listeners.forEach((fn) => fn());
}

/** @type {Set<() => void>} */
const listeners = new Set();
/** Adegan 3D berlangganan di sini supaya bisa menggambar ulang saat loop wrapper tidur. @param {() => void} fn */
export function subscribeOrder(fn) {
	listeners.add(fn);
	return () => listeners.delete(fn);
}

export const currentQuote = () => quote(order);
