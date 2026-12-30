/** Data dummy Printer Waras (deterministik). Nama orang, alamat, dan model hanya contoh. */
import { createRng, REF_DATE, person } from './dummy.js';

export const COMPLAINTS = ['jam', 'blink', 'belang', 'buntu', 'tidakNarik', 'mati', 'waste', 'bunyi'];
export const UNIT_STATUSES = ['diterima', 'diagnosa', 'tungguPart', 'dikerjakan', 'siap', 'diambil'];
export const KINDS = ['inkjet', 'laser', 'dotmatrix'];
export const MODELS = {
	inkjet: ['Inkjet tangki 4 warna', 'Multifungsi inkjet A4', 'Inkjet foto 6 warna', 'Inkjet A3 plus'],
	laser: ['Laser mono A4', 'Laser warna A4', 'Laser multifungsi mono', 'Laser mono jaringan'],
	dotmatrix: ['Dot matrix 24 pin', 'Dot matrix lebar 136 kolom', 'Dot matrix struk 9 pin']
};
export const TECHS = ['Dewi', 'Yudi', 'Bagas', 'Pak Wiryo', 'Nanda'];
const ACCESSORIES = ['kabel daya', 'kabel USB', 'tray kertas', 'cartridge', 'tutup belakang', 'tanpa kelengkapan'];

/** @param {number} n @param {string} p @param {number} w */
const code = (n, p, w = 3) => `${p}-${String(n).padStart(w, '0')}`;

export function makeUnits(count = 36, seed = 31) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const p = person(rng);
		const kind = rng.weighted(KINDS, [6, 3, 1]);
		const status = rng.weighted(UNIT_STATUSES, [3, 3, 2, 4, 3, 5]);
		const acc = [rng.pick(ACCESSORIES), rng.pick(ACCESSORIES)].filter((x, j, a) => a.indexOf(x) === j);
		return {
			id: code(count - i + 2410, 'UM', 4),
			customer: p.name,
			phone: p.phone,
			kind,
			model: rng.pick(MODELS[kind]),
			complaint: rng.pick(COMPLAINTS),
			accessories: acc.includes('tanpa kelengkapan') ? 'tanpa kelengkapan' : acc.join(', '),
			status,
			desk: rng.int(1, 5),
			tech: rng.pick(TECHS),
			estimate: rng.money(30000, 650000, 5000),
			receivedAt: new Date(REF_DATE.getTime() - i * rng.float(0.15, 0.7) * 86400000).toISOString(),
			age: Math.max(0, Math.round(i * 0.4))
		};
	});
}

export const JOB_TYPES = ['resetWaste', 'infus', 'gantiHead', 'bersihHead'];
export const JOB_STATUSES = ['antre', 'dikerjakan', 'selesai'];

export function makeJobs(count = 30, seed = 47) {
	const rng = createRng(seed);
	return Array.from({ length: count }, (_, i) => {
		const type = rng.weighted(JOB_TYPES, [4, 3, 1, 4]);
		const infus = type === 'infus';
		const kind = type === 'infus' && rng.bool(0.25) ? 'laser' : 'inkjet';
		return {
			id: code(count - i + 180, 'RI', 4),
			type,
			unit: code(rng.int(2380, 2442), 'UM', 4),
			model: rng.pick(MODELS[kind]),
			status: rng.weighted(JOB_STATUSES, [2, 2, 6]),
			tech: rng.pick(TECHS),
			k: infus ? rng.int(60, 100) : rng.int(0, 12),
			c: infus ? rng.int(40, 80) : rng.int(0, 10),
			m: infus ? rng.int(40, 80) : rng.int(0, 10),
			y: infus ? rng.int(40, 80) : rng.int(0, 10),
			price: { resetWaste: 90000, infus: 250000, gantiHead: 380000, bersihHead: 70000 }[type] + rng.pick([0, 0, 25000]),
			doneAt: new Date(REF_DATE.getTime() - i * rng.float(0.1, 0.6) * 86400000).toISOString()
		};
	});
}

export const ORG_TYPES = ['kantor', 'sekolah', 'klinik', 'toko'];
export const BILL_STATUSES = ['lunas', 'tertagih', 'terlambat'];
const ORG_NAMES = [
	['kantor', 'Notaris Hartini'], ['sekolah', 'SDN Sukun 2'], ['kantor', 'CV Mitra Bangunan'],
	['klinik', 'Klinik Pratama Sehat'], ['toko', 'Toko Buku Cahaya'], ['sekolah', 'SMP Taruna Mandiri'],
	['kantor', 'Kantor Akuntan Soebroto'], ['klinik', 'Praktik Dokter Gigi Ayu'], ['kantor', 'Biro Perjalanan Lintas Jawa'],
	['sekolah', 'MI Al-Hikmah'], ['toko', 'Apotek Kawi Farma'], ['kantor', 'Koperasi Simpan Pinjam Rukun'],
	['sekolah', 'SMK Teknik Bumi Aji'], ['kantor', 'PT Sumber Pangan Nusa'], ['toko', 'Fotokopi Merdeka'],
	['klinik', 'Laboratorium Medika Raya'], ['kantor', 'Kantor Desa Karangbesuki'], ['sekolah', 'TK Pelita Kasih'],
	['kantor', 'CV Rajawali Logistik'], ['toko', 'Toko Kain Sinar Jaya'], ['kantor', 'Bengkel Resmi Mulia Motor'],
	['sekolah', 'SMA Negeri 9 Malang'], ['klinik', 'Klinik Bersalin Sri Rahayu'], ['kantor', 'Konsultan Pajak Setia'],
	['toko', 'Percetakan Undangan Mekar'], ['kantor', 'Hotel Griya Kawi']
];

export function makeContracts(seed = 59) {
	const rng = createRng(seed);
	return ORG_NAMES.map(([type, name], i) => {
		const printers = type === 'sekolah' ? rng.int(4, 14) : rng.int(1, 6);
		const perPrinter = rng.pick([45000, 50000, 55000, 60000]);
		return {
			id: code(i + 1, 'KK', 3),
			name,
			type,
			contact: person(rng).name,
			phone: person(rng).phone,
			printers,
			visitsPerMonth: rng.pick([1, 1, 2, 4]),
			nextVisit: new Date(REF_DATE.getTime() + rng.int(1, 28) * 86400000).toISOString(),
			tonerDue: rng.bool(0.3),
			monthly: printers * perPrinter,
			status: rng.weighted(BILL_STATUSES, [6, 3, 1.4]),
			since: 2012 + rng.int(0, 13)
		};
	});
}

export const STOCK_CATS = ['tinta', 'toner', 'part', 'cartridge'];
export const INK_COLORS = ['K', 'C', 'M', 'Y'];

export function makeStock(seed = 71) {
	const rng = createRng(seed);
	/** @type {{ name: string, cat: string, color: string, price: number, unit: string }[]} */
	const base = [];
	for (const c of INK_COLORS) {
		const label = { K: 'hitam', C: 'cyan', M: 'magenta', Y: 'kuning' }[c];
		base.push({ name: `Tinta botol ${label} 100 ml`, cat: 'tinta', color: c, price: 45000, unit: 'botol' });
		base.push({ name: `Tinta botol ${label} 1 liter`, cat: 'tinta', color: c, price: 310000, unit: 'botol' });
	}
	for (const c of ['K', 'C', 'M', 'Y']) {
		const label = { K: 'hitam', C: 'cyan', M: 'magenta', Y: 'kuning' }[c];
		base.push({ name: `Toner refill ${label} laser warna`, cat: 'toner', color: c, price: 85000, unit: 'pak' });
	}
	base.push(
		{ name: 'Toner refill hitam laser mono A4', cat: 'toner', color: 'K', price: 65000, unit: 'pak' },
		{ name: 'Toner refill hitam laser mono besar', cat: 'toner', color: 'K', price: 90000, unit: 'pak' },
		{ name: 'Roller penarik kertas inkjet', cat: 'part', color: '', price: 55000, unit: 'buah' },
		{ name: 'Roller penarik kertas laser', cat: 'part', color: '', price: 75000, unit: 'buah' },
		{ name: 'Head cetak inkjet tangki', cat: 'part', color: '', price: 380000, unit: 'buah' },
		{ name: 'Head cetak dot matrix 24 pin', cat: 'part', color: '', price: 420000, unit: 'buah' },
		{ name: 'Pad waste ink (bantalan)', cat: 'part', color: '', price: 25000, unit: 'set' },
		{ name: 'Selang infus 4 warna', cat: 'part', color: '', price: 35000, unit: 'set' },
		{ name: 'Fuser film laser mono', cat: 'part', color: '', price: 160000, unit: 'buah' },
		{ name: 'Pita ribbon dot matrix', cat: 'part', color: '', price: 48000, unit: 'buah' },
		{ name: 'Cartridge hitam seri kecil', cat: 'cartridge', color: 'K', price: 140000, unit: 'buah' },
		{ name: 'Cartridge warna seri kecil', cat: 'cartridge', color: '', price: 175000, unit: 'buah' },
		{ name: 'Cartridge hitam seri besar', cat: 'cartridge', color: 'K', price: 210000, unit: 'buah' },
		{ name: 'Cartridge warna seri besar', cat: 'cartridge', color: '', price: 260000, unit: 'buah' },
		{ name: 'Drum unit laser mono', cat: 'part', color: '', price: 330000, unit: 'buah' },
		{ name: 'Chip reset cartridge', cat: 'part', color: '', price: 30000, unit: 'buah' }
	);
	return base.map((b, i) => {
		const min = rng.pick([3, 4, 5, 6, 8]);
		const stock = rng.weighted([rng.int(0, min - 1), rng.int(min, min + 4), rng.int(min + 5, 40)], [2.2, 2, 6]);
		return { id: code(i + 1, 'ST', 3), ...b, stock, min, updatedAt: rng.pastDate(40).toISOString() };
	});
}

/** Hari ini di bengkel: linimasa. [jam, kunci, status] */
export const AGENDA = [
	['08:00', 'open', 'done'],
	['08:30', 'pickupNotaris', 'done'],
	['09:15', 'diagSekolah', 'done'],
	['10:00', 'infus6', 'now'],
	['11:30', 'janjiKlinik', 'next'],
	['13:00', 'partDatang', 'next'],
	['14:00', 'ambilToko', 'next'],
	['15:30', 'kunjunganHotel', 'next'],
	['17:30', 'tutup', 'next']
];

/** Pendapatan 7 hari (ribu Rupiah) per layanan. */
export const WEEK = [
	{ d: 0, jasa: 640, tinta: 410, part: 380, kontrak: 0 },
	{ d: 1, jasa: 720, tinta: 520, part: 290, kontrak: 1200 },
	{ d: 2, jasa: 580, tinta: 460, part: 520, kontrak: 0 },
	{ d: 3, jasa: 810, tinta: 640, part: 460, kontrak: 650 },
	{ d: 4, jasa: 690, tinta: 530, part: 340, kontrak: 0 },
	{ d: 5, jasa: 940, tinta: 780, part: 610, kontrak: 1800 },
	{ d: 6, jasa: 410, tinta: 290, part: 150, kontrak: 0 }
];

/** Heatmap jam sibuk: unit masuk per jam (08-17) per hari Sen-Sab. */
export function makeHeat(seed = 9) {
	const rng = createRng(seed);
	return Array.from({ length: 6 }, (_, d) =>
		Array.from({ length: 10 }, (_, h) => {
			const peak = h === 1 || h === 2 ? 1.8 : h === 5 || h === 6 ? 1.3 : 0.7;
			const weekend = d === 5 ? 1.2 : 1;
			return Math.round(rng.float(0, 3.4) * peak * weekend);
		})
	);
}
