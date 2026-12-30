/** Tarif demo Printer Waras. Satu sumber untuk alat pesanan, daftar tarif, dan modal pesan. */

export const TYPES = ['inkjet', 'laser', 'dotmatrix'];
export const SERVICES = ['cek', 'bersih', 'reset', 'infus', 'part'];

/** Harga jasa per unit (Rupiah) menurut jenis printer dan layanan. */
export const BASE = {
	inkjet: { cek: 30000, bersih: 70000, reset: 90000, infus: 250000, part: 150000 },
	laser: { cek: 40000, bersih: 95000, reset: 60000, infus: 85000, part: 220000 },
	dotmatrix: { cek: 35000, bersih: 85000, reset: 55000, infus: 45000, part: 180000 }
};

/** Estimasi pengerjaan: [jam minimum, jam maksimum]. 24 jam = 1 hari kerja. */
export const HOURS = {
	cek: [0.5, 1],
	bersih: [1, 3],
	reset: [1, 2],
	infus: [2, 4],
	part: [24, 72]
};

export const WARRANTY_DAYS = { cek: 0, bersih: 14, reset: 30, infus: 30, part: 60 };
export const PICKUP_FEE = 25000;

/** @param {number} units */
export function discountRate(units) {
	if (units >= 6) return 0.15;
	if (units >= 3) return 0.1;
	if (units >= 2) return 0.05;
	return 0;
}

/**
 * @param {{ type: string, service: string, units: number, pickup: boolean }} o
 */
export function quote(o) {
	const unit = BASE[/** @type {'inkjet'} */ (o.type)]?.[/** @type {'cek'} */ (o.service)] ?? 0;
	const gross = unit * o.units;
	const rate = discountRate(o.units);
	const discount = Math.round((gross * rate) / 500) * 500;
	const pickupFee = o.pickup && o.units < 3 ? PICKUP_FEE : 0;
	const [h1, h2] = HOURS[/** @type {'cek'} */ (o.service)];
	// Unit banyak butuh waktu sedikit lebih lama.
	const extra = o.units > 3 ? 1.5 : 1;
	return {
		unit,
		gross,
		rate,
		discount,
		pickupFee,
		total: gross - discount + pickupFee,
		hoursMin: h1,
		hoursMax: Math.round(h2 * extra * 2) / 2,
		warranty: WARRANTY_DAYS[/** @type {'cek'} */ (o.service)]
	};
}

/** Pesanan populer yang bisa dipakai ulang di alat pesanan. */
export const POPULAR = [
	{ id: 'sekolah', type: 'inkjet', service: 'infus', units: 6, pickup: false },
	{ id: 'notaris', type: 'laser', service: 'bersih', units: 2, pickup: true },
	{ id: 'toko', type: 'dotmatrix', service: 'part', units: 1, pickup: false },
	{ id: 'rumah', type: 'inkjet', service: 'reset', units: 1, pickup: true }
];
