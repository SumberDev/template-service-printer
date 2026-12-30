/**
 * Menu sidebar dashboard. `label` = KUNCI i18n (bukan teks). `href` tanpa base path.
 */
import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
import Printer from '@lucide/svelte/icons/printer';
import Droplets from '@lucide/svelte/icons/droplets';
import Building2 from '@lucide/svelte/icons/building-2';
import Package from '@lucide/svelte/icons/package';

/** @typedef {{ href: string, label: string, icon: any, badge?: string }} NavItem */

/** @type {NavItem[]} */
export const NAV = [
	{ href: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
	{ href: '/dashboard/unit-masuk', label: 'nav.unitMasuk', icon: Printer, badge: '18' },
	{ href: '/dashboard/reset-infus', label: 'nav.resetInfus', icon: Droplets },
	{ href: '/dashboard/kontrak-kantor', label: 'nav.kontrakKantor', icon: Building2 },
	{ href: '/dashboard/stok', label: 'nav.stok', icon: Package }
];

/** Peta href -> kunci label, dipakai breadcrumb. */
export const NAV_LABELS = Object.fromEntries(NAV.map((i) => [i.href, i.label]));
