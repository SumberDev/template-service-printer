/**
 * Adegan hero Printer Waras: printer di atas alas bundar. Bereaksi pada alat pesanan
 * (jenis, layanan, jumlah). Hanya file di folder ini yang boleh mengimpor 'three'.
 * Render tidur setelah ±2 dtk tanpa perubahan; gerak hanya dari pointer dan perubahan pilihan.
 */
import {
	WebGLRenderer,
	Scene,
	PerspectiveCamera,
	Group,
	Mesh,
	MeshStandardMaterial,
	MeshLambertMaterial,
	MeshBasicMaterial,
	CylinderGeometry,
	BoxGeometry,
	PlaneGeometry,
	LatheGeometry,
	TorusGeometry,
	SphereGeometry,
	Vector2,
	DirectionalLight,
	HemisphereLight,
	CanvasTexture,
	SRGBColorSpace,
	ACESFilmicToneMapping,
	PMREMGenerator,
	Color,
	MathUtils
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { order, subscribeOrder } from '$lib/stores/order.svelte.js';

const INK = { K: 0x2b2522, C: 0x1f9a8e, M: 0xc2324f, Y: 0xf0b32b };

/** @param {number} a @param {number} b @param {number} k */
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function makeShadowTexture() {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d');
	if (!g) return null;
	const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
	grd.addColorStop(0, 'rgba(0,0,0,0.55)');
	grd.addColorStop(0.6, 'rgba(0,0,0,0.18)');
	grd.addColorStop(1, 'rgba(0,0,0,0)');
	g.fillStyle = grd;
	g.fillRect(0, 0, 128, 128);
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

/** Lembar uji cetak: batang K C M Y, tanda registrasi, tangga nozzle. */
function makeTestPage() {
	const c = document.createElement('canvas');
	c.width = 256;
	c.height = 180;
	const g = c.getContext('2d');
	if (!g) return null;
	g.fillStyle = '#fbf8f0';
	g.fillRect(0, 0, 256, 180);
	const cols = ['#2b2522', '#1f9a8e', '#c2324f', '#f0b32b'];
	cols.forEach((col, i) => {
		g.fillStyle = col;
		g.fillRect(18 + i * 55, 18, 50, 26);
		for (let k = 0; k < 14; k++) g.fillRect(18 + i * 55 + (k % 2) * 2, 58 + k * 5, 50 - ((k * 7) % 34), 2);
	});
	g.strokeStyle = '#2b2522';
	g.lineWidth = 1.5;
	g.beginPath();
	g.arc(222, 150, 9, 0, Math.PI * 2);
	g.moveTo(208, 150);
	g.lineTo(236, 150);
	g.moveTo(222, 136);
	g.lineTo(222, 164);
	g.stroke();
	g.fillStyle = '#2b2522';
	for (let k = 0; k < 6; k++) g.fillRect(18, 140 + k * 5, 150 - k * 12, 2);
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

/** Kertas kontinu dot matrix: tepi berlubang dan garis hijau pucat (warna hangat). */
function makeTractorPage() {
	const c = document.createElement('canvas');
	c.width = 128;
	c.height = 256;
	const g = c.getContext('2d');
	if (!g) return null;
	g.fillStyle = '#f6f0df';
	g.fillRect(0, 0, 128, 256);
	g.fillStyle = '#e9e2c9';
	for (let y = 0; y < 256; y += 32) g.fillRect(12, y, 104, 16);
	g.fillStyle = '#a89f86';
	for (let y = 8; y < 256; y += 16) {
		g.beginPath();
		g.arc(6, y, 2.4, 0, 7);
		g.arc(122, y, 2.4, 0, 7);
		g.fill();
	}
	g.fillStyle = '#4a4038';
	for (let y = 30; y < 200; y += 14) g.fillRect(20, y, 40 + ((y * 7) % 50), 2);
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ context: WebGL2RenderingContext, width: number, height: number, dpr: number, colors: Record<string, number>, reducedMotion: boolean }} opts
 */
export default function createScene(canvas, { context, width, height, dpr, colors, reducedMotion }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
	renderer.setPixelRatio(dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.outputColorSpace = SRGBColorSpace;

	const scene = new Scene();
	// Pantulan lingkungan (RoomEnvironment lewat PMREM). Di renderer software (tanpa GPU) langkah ini
	// memakan beberapa detik untuk kompilasi shader, jadi diganti pencahayaan ambient + hemisfer yang murah.
	const dbg = context.getExtension('WEBGL_debug_renderer_info');
	const gpuName = String(dbg ? context.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '');
	const software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpuName);
	/** @type {{ dispose: () => void }} */
	let envTex = { dispose() {} };
	/** @type {{ dispose: () => void }} */
	let pmrem = { dispose() {} };
	if (!software) {
		const gen = new PMREMGenerator(renderer);
		const tex = gen.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: 64 }).texture;
		scene.environment = tex;
		scene.environmentIntensity = 0.75;
		envTex = tex;
		pmrem = gen;
	} else {
		scene.add(new HemisphereLight(0xfff4e0, 0x6b4a32, 1.5));
	}

	const camera = new PerspectiveCamera(28, width / Math.max(1, height), 0.1, 60);
	const lookAt = { x: 0, y: 0.95, z: 0 };
	let camDist = 11.4;
	/** Jarak kamera agar seluruh alas (diameter 6.6) muat pada lebar kanvas. */
	const fit = (/** @type {number} */ w, /** @type {number} */ h) => {
		const aspect = w / Math.max(1, h);
		camera.aspect = aspect;
		camera.fov = aspect < 0.9 ? 34 : 28;
		camDist = Math.max(11.4, 6.3 / (2 * Math.tan((camera.fov * Math.PI) / 360) * aspect));
		lookAt.y = aspect > 1.15 ? 0.62 : 0.95;
		camera.updateProjectionMatrix();
	};

	const key = new DirectionalLight(0xfff0d8, software ? 2.6 : 2.2);
	key.position.set(-4, 7, 6);
	scene.add(key);
	const rim = new DirectionalLight(0xffe2a8, 1.1);
	rim.position.set(5, 3, -5);
	scene.add(rim);

	/** @type {{ dispose: () => void }[]} */
	const disposables = [];
	/** @template {{ dispose: () => void }} T @param {T} d @returns {T} */
	const own = (d) => (disposables.push(d), d);

	// Di renderer software dipakai material Lambert (shader jauh lebih ringan untuk dikompilasi).
	function Std(/** @type {any} */ o) {
		if (!software) return new MeshStandardMaterial(o);
		const { roughness, metalness, ...rest } = o;
		void roughness;
		void metalness;
		return new MeshLambertMaterial(rest);
	}
	// Material bersama
	const mBody = own(new Std({ color: 0xece4d3, roughness: 0.48, metalness: 0.02 }));
	const mDark = own(new Std({ color: 0x2b2623, roughness: 0.5, metalness: 0.1 }));
	const mGlass = own(new Std({ color: 0x14110f, roughness: 0.08, metalness: 0.35 }));
	const mMetal = own(new Std({ color: 0xb9b2a4, roughness: 0.28, metalness: 0.9 }));
	const mPaper = own(new Std({ color: 0xfbf8f0, roughness: 0.9 }));
	const mAccent = own(new Std({ color: colors.primary, roughness: 0.4, metalness: 0.1 }));
	const mLed = own(new Std({ color: 0x222222, emissive: 0xf0a020, emissiveIntensity: 1.6, roughness: 0.4 }));
	const mPlatTop = own(new Std({ color: 0x4b2e20, roughness: 0.7, metalness: 0 }));
	const mPlatSide = own(new Std({ color: 0x2e1c14, roughness: 0.6, metalness: 0.05 }));
	const mMark = own(new Std({ color: colors.primary, roughness: 0.9, metalness: 0 }));
	/** @param {Record<string, number>} c */
	const paintStage = (c) => {
		const r = (c.page >> 16) & 255, g2 = (c.page >> 8) & 255, b = c.page & 255;
		const dark = (0.2126 * r + 0.7152 * g2 + 0.0722 * b) / 255 < 0.4;
		mPlatTop.color.setHex(dark ? 0x4a3d31 : 0x4b2e20);
		mPlatSide.color.setHex(dark ? 0x241d17 : 0x2e1c14);
		mMark.color.setHex(c.primary);
		mAccent.color.setHex(c.primary);
	};
	paintStage(colors);
	const mLiquid = {
		K: own(new Std({ color: INK.K, roughness: 0.25, metalness: 0.05 })),
		C: own(new Std({ color: INK.C, roughness: 0.25, metalness: 0.05 })),
		M: own(new Std({ color: INK.M, roughness: 0.25, metalness: 0.05 })),
		Y: own(new Std({ color: INK.Y, roughness: 0.25, metalness: 0.05 }))
	};
	const mCap = own(new Std({ color: 0xf1ead9, roughness: 0.5 }));

	const shadowTex = own(/** @type {any} */ (makeShadowTexture()));
	const mShadow = own(new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
	const testTex = own(/** @type {any} */ (makeTestPage()));
	const mTest = own(new Std({ map: testTex, roughness: 0.85, side: 2 }));
	const tractorTex = own(/** @type {any} */ (makeTractorPage()));
	const mTractor = own(new Std({ map: tractorTex, roughness: 0.9, side: 2 }));

	// Geometri bersama
	const geo = {
		/** @type {Record<string, any>} */
		cache: {}
	};
	/** @param {number} w @param {number} h @param {number} d @param {number} r */
	const rbox = (w, h, d, r = 0.06) => {
		const k = `${w}|${h}|${d}|${r}`;
		return (geo.cache[k] ??= own(new RoundedBoxGeometry(w, h, d, 3, r)));
	};
	const box = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ d) => {
		const k = `b${w}|${h}|${d}`;
		return (geo.cache[k] ??= own(new BoxGeometry(w, h, d)));
	};

	// Alas bundar + tanda registrasi
	const stage = new Group();
	scene.add(stage);
	const plat = new Group();
	stage.add(plat);
	const platTop = new Mesh(own(new CylinderGeometry(2.95, 2.95, 0.3, 72)), [mPlatSide, mPlatTop, mPlatSide]);
	platTop.position.y = -0.15;
	plat.add(platTop);
	const ringGeo = own(new TorusGeometry(2.72, 0.022, 6, 96));
	const ring = new Mesh(ringGeo, mMark);
	ring.rotation.x = Math.PI / 2;
	ring.position.y = 0.004;
	plat.add(ring);
	for (const rot of [0, Math.PI / 2]) {
		const line = new Mesh(box(5.7, 0.006, 0.03), mMark);
		line.rotation.y = rot;
		line.position.y = 0.003;
		plat.add(line);
	}
	const groundShadow = new Mesh(own(new PlaneGeometry(9.5, 9.5)), mShadow);
	groundShadow.rotation.x = -Math.PI / 2;
	groundShadow.position.y = -0.31;
	groundShadow.scale.set(1, 1, 0.8);
	stage.add(groundShadow);

	// ---------- Printer ----------
	const bottleProfile = [
		new Vector2(0, 0), new Vector2(0.17, 0), new Vector2(0.19, 0.03), new Vector2(0.19, 0.5),
		new Vector2(0.16, 0.6), new Vector2(0.07, 0.66), new Vector2(0.07, 0.76), new Vector2(0.095, 0.78), new Vector2(0.095, 0.84), new Vector2(0, 0.84)
	];
	const bottleGeo = own(new LatheGeometry(bottleProfile, 28));
	const labelGeo = own(new CylinderGeometry(0.196, 0.196, 0.22, 28, 1, true));
	const capGeo = own(new CylinderGeometry(0.1, 0.1, 0.08, 20));
	const glassMat = own(new Std({ color: 0xcfc6b4, roughness: 0.2, metalness: 0.1 }));

	/** @param {string} type */
	function buildPrinter(type) {
		const g = new Group();
		const inner = new Group();
		g.add(inner);
		/** @type {Record<string, any>} */
		const parts = {};

		const sh = new Mesh(own(new PlaneGeometry(1, 1)), mShadow);
		sh.rotation.x = -Math.PI / 2;
		sh.position.y = 0.006;
		g.add(sh);

		const add = (/** @type {Mesh} */ m, x = 0, y = 0, z = 0, parent = inner) => {
			m.position.set(x, y, z);
			parent.add(m);
			return m;
		};

		// LED status (semua jenis)
		const led = new Mesh(own(new SphereGeometry(0.035, 12, 8)), mLed);
		parts.led = led;

		// Lembar keluar (uji cetak)
		const sheet = new Mesh(own(new PlaneGeometry(1.45, 1.02)), mTest);
		sheet.rotation.x = -Math.PI / 2;
		parts.sheet = sheet;

		if (type === 'inkjet') {
			const w = 2.4, d = 1.7;
			shadowSize(sh, 3.9, 3.2);
			add(new Mesh(rbox(w, 0.62, d, 0.1), mBody), 0, 0.31, 0);
			add(new Mesh(rbox(1.9, 0.07, 0.95, 0.03), mDark), 0, 0.13, d / 2 + 0.28);
			add(new Mesh(box(1.72, 0.05, 0.82), mPaper), 0, 0.18, d / 2 + 0.28);
			add(new Mesh(box(1.8, 0.09, 0.04), mDark), 0, 0.46, d / 2 + 0.005);
			// rel + kereta cetak di bawah tutup
			add(new Mesh(own(new CylinderGeometry(0.025, 0.025, 2.1, 10)), mMetal), 0, 0.66, -0.1).rotation.z = Math.PI / 2;
			const carriage = add(new Mesh(rbox(0.38, 0.2, 0.34, 0.04), mAccent), -0.3, 0.64, -0.1);
			parts.carriage = carriage;
			// tutup pemindai
			const lid = new Group();
			lid.position.set(0, 0.63, -d / 2);
			inner.add(lid);
			add(new Mesh(rbox(w, 0.17, d, 0.08), mBody), 0, 0.085, d / 2, lid);
			add(new Mesh(rbox(2.0, 0.03, 1.34, 0.012), mGlass), 0, 0.172, d / 2, lid);
			parts.lid = lid;
			// panel kontrol
			const panel = add(new Mesh(rbox(0.95, 0.05, 0.34, 0.02), mDark), 0.62, 0.56, d / 2 - 0.2);
			panel.rotation.x = -0.28;
			add(new Mesh(box(0.34, 0.012, 0.16), mGlass), 0.82, 0.59, d / 2 - 0.22).rotation.x = -0.28;
			for (let i = 0; i < 3; i++) {
				const b = add(new Mesh(own(new CylinderGeometry(0.035, 0.035, 0.02, 14)), mCap), 0.4 + i * 0.09, 0.595, d / 2 - 0.12);
				b.rotation.x = -0.28;
			}
			add(led, 0.34, 0.6, d / 2 - 0.3);
			sheet.position.set(0, 0.43, d / 2 + 0.05);
			inner.add(sheet);
			parts.sheetFrom = d / 2 + 0.05;
			parts.sheetTo = d / 2 + 0.7;
			parts.partY = 0.64;
			parts.partX = -0.3;
			parts.partZ = -0.1;
			parts.size = 1;
		} else if (type === 'laser') {
			const w = 2.2, d = 1.75, h = 1.1;
			shadowSize(sh, 3.7, 3.2);
			add(new Mesh(rbox(w, h, d, 0.09), mBody), 0, h / 2, 0);
			add(new Mesh(rbox(w + 0.02, 0.28, d - 0.05, 0.05), mDark), 0, 0.14, 0.02);
			add(new Mesh(box(0.85, 0.03, 0.05), mMetal), 0, 0.14, d / 2 - 0.01);
			// jendela toner K C M Y
			['K', 'C', 'M', 'Y'].forEach((c, i) => {
				add(new Mesh(rbox(0.38, 0.5, 0.05, 0.015), /** @type {any} */ (mLiquid)[c]), -0.66 + i * 0.44, 0.7, d / 2 + 0.005);
			});
			add(new Mesh(box(1.9, 0.04, 0.05), mDark), 0, 0.99, d / 2 + 0.005);
			// tray keluaran miring di atas
			const lid = new Group();
			lid.position.set(0, h, -d / 2 + 0.1);
			inner.add(lid);
			const top = add(new Mesh(rbox(w - 0.1, 0.1, d - 0.28, 0.04), mDark), 0, 0.05, (d - 0.28) / 2, lid);
			top.rotation.x = 0;
			add(new Mesh(box(1.6, 0.012, 0.9), mPaper), 0, 0.12, 0.7, lid);
			parts.lid = lid;
			const panel = add(new Mesh(rbox(0.8, 0.05, 0.3, 0.02), mDark), 0.55, h + 0.01, d / 2 - 0.3);
			panel.rotation.x = -0.2;
			add(led, 0.28, h + 0.05, d / 2 - 0.34);
			sheet.position.set(0, 0.2, d / 2 + 0.05);
			sheet.position.y = h - 0.02;
			sheet.position.z = d / 2 - 0.5;
			inner.add(sheet);
			parts.sheetFrom = 0.2;
			parts.sheetTo = 0.55;
			parts.sheetAxis = 'z-top';
			parts.partY = h + 0.1;
			parts.partX = 0;
			parts.partZ = 0.1;
			parts.size = 1.0;
		} else {
			const w = 2.9, d = 1.5;
			shadowSize(sh, 4.4, 3);
			add(new Mesh(rbox(w, 0.62, d, 0.08), mBody), 0, 0.31, 0);
			add(new Mesh(rbox(w - 0.1, 0.1, 0.5, 0.03), mDark), 0, 0.67, d / 2 - 0.3);
			// penggulung (platen)
			const platen = add(new Mesh(own(new CylinderGeometry(0.2, 0.2, w - 0.3, 24)), mDark), 0, 0.82, -0.2);
			platen.rotation.z = Math.PI / 2;
			add(new Mesh(own(new CylinderGeometry(0.03, 0.03, w - 0.2, 10)), mMetal), 0, 0.72, 0.25).rotation.z = Math.PI / 2;
			const carriage = add(new Mesh(rbox(0.5, 0.22, 0.28, 0.04), mAccent), -0.5, 0.74, 0.25);
			parts.carriage = carriage;
			// kertas kontinu naik di belakang
			const tract = add(new Mesh(own(new PlaneGeometry(1.8, 1.5)), mTractor), 0, 1.5, -0.55);
			tract.rotation.x = -0.18;
			add(new Mesh(box(1.9, 0.03, 0.4), mPaper), 0, 0.64, -0.62);
			// tutup panel
			const lid = new Group();
			lid.position.set(0, 0.93, -0.55);
			inner.add(lid);
			add(new Mesh(box(2.3, 0.03, 0.9), glassMat), 0, 0.01, 0.45, lid);
			parts.lid = lid;
			add(new Mesh(rbox(0.7, 0.05, 0.28, 0.02), mDark), 1.0, 0.64, d / 2 - 0.1);
			add(led, 0.82, 0.68, d / 2 - 0.1);
			sheet.scale.set(0.85, 0.85, 1);
			sheet.position.set(0.1, 0.66, d / 2 + 0.05);
			inner.add(sheet);
			parts.sheetFrom = d / 2 - 0.15;
			parts.sheetTo = d / 2 + 0.6;
			parts.partY = 0.74;
			parts.partX = -0.5;
			parts.partZ = 0.25;
			parts.size = 0.92;
		}

		// bagian lepas (part) yang terangkat saat ganti part
		const part = new Mesh(rbox(0.26, 0.1, 0.2, 0.025), mMetal);
		part.visible = false;
		inner.add(part);
		parts.part = part;
		parts.inner = inner;
		parts.type = type;
		return { g, parts };
	}

	/** @param {Mesh} m @param {number} sx @param {number} sz */
	function shadowSize(m, sx, sz) {
		m.scale.set(sx, sz, 1);
	}

	// Botol tinta (infus)
	const tanks = new Group();
	stage.add(tanks);
	/** @type {Mesh[]} */
	const tankMeshes = [];
	['K', 'C', 'M', 'Y'].forEach((c, i) => {
		const b = new Group();
		const body = new Mesh(bottleGeo, /** @type {any} */ (mLiquid)[c]);
		const label = new Mesh(labelGeo, mCap);
		label.position.y = 0.3;
		const cap = new Mesh(capGeo, mCap);
		cap.position.y = 0.86;
		b.add(body, label, cap);
		b.position.set(i * 0.5 - 0.75, 0, 0);
		tanks.add(b);
		tankMeshes.push(body);
	});
	tanks.position.set(1.2, 0, 2.3);
	tanks.rotation.y = -0.5;
	tanks.visible = false;

	// ---------- Keadaan & animasi ----------
	let built = { type: '', units: 0 };
	/** @type {ReturnType<typeof buildPrinter>[]} */
	let printers = [];
	let spawn = 1;
	const tw = { sheet: 0, lid: 0, tanks: 0, led: 0, part: 0 };
	const target = { sheet: 0, lid: 0, tanks: 0, led: 0, part: 0 };
	const view = { yaw: -0.5, pitch: 0, ty: -0.5, tp: 0 };
	let activeUntil = 0;
	let last = performance.now();
	let disposed = false;
	let kicking = false;
	const instant = reducedMotion;

	const layouts = {
		1: [{ x: 0, z: 0, s: 1 }],
		2: [{ x: -1.35, z: 0.1, s: 0.8 }, { x: 1.35, z: -0.15, s: 0.8 }],
		3: [{ x: -1.55, z: 0.55, s: 0.66 }, { x: 1.55, z: 0.55, s: 0.66 }, { x: 0, z: -0.95, s: 0.66 }]
	};
	const typeScale = { inkjet: 1, laser: 0.98, dotmatrix: 0.88 };

	function wake(ms = 2200) {
		activeUntil = performance.now() + ms;
	}

	function rebuild() {
		for (const p of printers) {
			stage.remove(p.g);
		}
		printers = [];
		const n = Math.min(3, Math.max(1, order.units));
		const lay = /** @type {any} */ (layouts)[n];
		for (const l of lay) {
			const p = buildPrinter(order.type);
			const sc = l.s * /** @type {any} */ (typeScale)[order.type];
			p.g.position.set(l.x, 0, l.z);
			p.g.scale.setScalar(sc);
			p.g.userData.base = sc;
			p.g.rotation.y = l.x > 0.5 ? -0.3 : l.x < -0.5 ? 0.3 : 0;
			stage.add(p.g);
			printers.push(p);
		}
		built = { type: order.type, units: n };
		spawn = instant ? 1 : 0;
	}

	function syncTargets() {
		const s = order.service;
		target.sheet = s === 'cek' || s === 'bersih' ? 1 : 0;
		target.lid = s === 'part' ? 1 : s === 'bersih' ? 0.45 : 0;
		target.tanks = s === 'infus' ? 1 : 0;
		target.led = s === 'reset' ? 1 : 0;
		target.part = s === 'part' ? 1 : 0;
		if (instant) Object.assign(tw, target);
	}

	function onOrder() {
		if (disposed) return;
		const n = Math.min(3, Math.max(1, order.units));
		if (built.type !== order.type || built.units !== n) rebuild();
		syncTargets();
		wake();
		kick();
	}
	const unsub = subscribeOrder(onOrder);

	function settled() {
		return (
			spawn >= 1 &&
			Math.abs(tw.sheet - target.sheet) < 0.002 &&
			Math.abs(tw.lid - target.lid) < 0.002 &&
			Math.abs(tw.tanks - target.tanks) < 0.002 &&
			Math.abs(tw.led - target.led) < 0.002 &&
			Math.abs(tw.part - target.part) < 0.002 &&
			Math.abs(view.yaw - view.ty) < 0.001
		);
	}

	const ledOn = new Color(0x2fb866);
	const ledOff = new Color(0xf0a020);

	function frame() {
		const now = performance.now();
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		if (!instant) {
			spawn = Math.min(1, spawn + dt * 2.6);
			tw.sheet = damp(tw.sheet, target.sheet, 5, dt);
			tw.lid = damp(tw.lid, target.lid, 5, dt);
			tw.tanks = damp(tw.tanks, target.tanks, 5, dt);
			tw.led = damp(tw.led, target.led, 8, dt);
			tw.part = damp(tw.part, target.part, 4.5, dt);
			view.yaw = damp(view.yaw, view.ty, 3.5, dt);
			view.pitch = damp(view.pitch, view.tp, 3.5, dt);
		} else {
			view.yaw = view.ty;
			view.pitch = view.tp;
		}
		const ease = 1 - (1 - spawn) ** 3;

		stage.rotation.y = view.yaw;
		camera.position.set(0, camDist * 0.27 + view.pitch * 1.4, camDist);
		camera.lookAt(lookAt.x, lookAt.y, lookAt.z);

		for (const p of printers) {
			const { parts, g } = p;
			g.scale.setScalar(g.userData.base * (0.86 + 0.14 * ease));
			g.visible = ease > 0.02;
			if (parts.lid) parts.lid.rotation.x = -tw.lid * (parts.type === 'dotmatrix' ? 0.9 : 1.05);
			if (parts.sheet) {
				const sh = parts.sheet;
				if (parts.sheetAxis === 'z-top') {
					sh.position.z = 0.1 + tw.sheet * 0.55;
					sh.position.y = 1.12 + 0.004;
				} else {
					sh.position.z = parts.sheetFrom + tw.sheet * (parts.sheetTo - parts.sheetFrom);
				}
				sh.visible = tw.sheet > 0.01;
			}
			if (parts.part) {
				parts.part.visible = tw.part > 0.02;
				parts.part.position.set(parts.partX, parts.partY + 0.08 + tw.part * (0.5 + Math.sin(now / 500) * 0.02), parts.partZ);
				parts.part.rotation.y = tw.part * 0.6;
			}
			if (parts.carriage) parts.carriage.position.x = (parts.type === 'dotmatrix' ? -0.5 : -0.3) + tw.lid * 0.5 * (tw.part > 0.5 ? 0 : 1);
			if (parts.led) {
				mLed.emissive.copy(ledOff).lerp(ledOn, tw.led);
			}
		}
		tanks.visible = tw.tanks > 0.02;
		tanks.scale.setScalar(0.6 + 0.4 * tw.tanks);
		tanks.position.y = (1 - tw.tanks) * -0.3;

		renderer.render(scene, camera);
		return !settled();
	}

	function kick() {
		if (kicking || disposed) return;
		kicking = true;
		const tick = () => {
			if (disposed) return;
			const more = frame();
			if (more) requestAnimationFrame(tick);
			else kicking = false;
		};
		requestAnimationFrame(tick);
	}

	fit(width, height);
	rebuild();
	spawn = 1;
	syncTargets();
	frame();

	return {
		render() {
			// Dipanggil wrapper tiap frame saat terlihat; tidur bila tak ada perubahan ±2 dtk.
			if (performance.now() > activeUntil) return;
			frame();
		},
		resize(/** @type {number} */ w, /** @type {number} */ h) {
			renderer.setSize(w, h, false);
			fit(w, h);
			wake(600);
			frame();
		},
		setColors(/** @type {Record<string, number>} */ c) {
			paintStage(c);
			wake(400);
			frame();
		},
		pointer(/** @type {number} */ x, /** @type {number} */ y) {
			view.ty = -0.5 + MathUtils.clamp(x, -1, 1) * 0.32;
			view.tp = MathUtils.clamp(y, -1, 1) * 0.5;
			wake();
		},
		dispose() {
			disposed = true;
			unsub();
			disposables.forEach((d) => d.dispose());
			envTex.dispose();
			pmrem.dispose();
			renderer.dispose();
		}
	};
}
