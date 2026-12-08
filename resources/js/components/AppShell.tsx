import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    BrainCircuit,
    ChevronRight,
    ClipboardCheck,
    FileText,
    LayoutDashboard,
    LogOut,
    type LucideIcon,
    Map as MapIcon,
    Menu,
    Mountain,
    Radio,
    Satellite,
    ShieldCheck,
    TriangleAlert,
    UserCog,
    Users,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { roleLabel, useAuth } from '../lib/auth';
import ThemeToggle from './ThemeToggle';

interface NavItem {
    href: string;
    label: string;
    icon: LucideIcon;
}

const sections: { label: string; items: NavItem[] }[] = [
    {
        label: 'Operasi',
        items: [
            { href: '/', label: 'Ringkasan Nasional', icon: LayoutDashboard },
            { href: '/peta', label: 'Peta Nasional', icon: MapIcon },
            { href: '/prediksi', label: 'Prediksi & Solusi', icon: BrainCircuit },
        ],
    },
    {
        label: 'Data Lapangan',
        items: [
            { href: '/bencana', label: 'Data Bencana', icon: TriangleAlert },
            { href: '/gunung', label: 'Gunung Api', icon: Mountain },
            { href: '/dampak', label: 'Warga Terdampak', icon: Users },
            { href: '/laporan', label: 'Laporan Warga', icon: FileText },
        ],
    },
    {
        label: 'Program',
        items: [
            { href: '/mitigasi', label: 'Mitigasi', icon: ShieldCheck },
            { href: '/kesiapsiagaan', label: 'Kesiapsiagaan', icon: ClipboardCheck },
        ],
    },
    {
        label: 'Sumber Resmi',
        items: [{ href: '/bmkg', label: 'Monitoring BMKG', icon: Radio }],
    },
];

const adminSection = {
    label: 'Administrasi',
    items: [{ href: '/pengguna', label: 'Manajemen Pengguna', icon: UserCog }],
};

interface Props {
    title: string;
    eyebrow?: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}

export default function AppShell({ title, eyebrow = 'National Disaster Command', subtitle, actions, children }: Props) {
    const page = usePage();
    const auth = useAuth();
    const user = auth.user;
    const path = page.url.split('?')[0];
    const [mobileOpen, setMobileOpen] = useState(false);
    const [clock, setClock] = useState(() => new Date());
    const flashed = page.flash as { toast?: unknown } | undefined;
    const [toast, setToast] = useState<string | null>(null);

    useEffect(() => {
        const timer = window.setInterval(() => setClock(new Date()), 1000);

        return () => window.clearInterval(timer);
    }, []);

    useEffect(() => {
        if (typeof flashed?.toast === 'string') {
            setToast(flashed.toast);
            const timer = window.setTimeout(() => setToast(null), 6000);

            return () => window.clearTimeout(timer);
        }
    }, [flashed?.toast]);

    const isActive = (href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));
    const navSections = auth.can.manage_users ? [...sections, adminSection] : sections;
    const initials = user
        ? user.name
              .split(' ')
              .slice(0, 2)
              .map((part) => part[0])
              .join('')
              .toUpperCase()
        : '';

    const clockLabel = clock.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'Asia/Jakarta',
    });

    return (
        <>
            <Head title={`${title} — Pemetaan Penanggulangan Bencana Nasional`} />

            <div className="flex min-h-screen">
                <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-line/70 bg-panel/70 backdrop-blur-lg lg:flex">
                    <Brand />

                    <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
                        {navSections.map((section) => (
                            <div key={section.label}>
                                <p className="eyebrow px-3 pb-2">{section.label}</p>
                                <ul className="space-y-0.5">
                                    {section.items.map((item) => {
                                        const active = isActive(item.href);

                                        return (
                                            <li key={item.href}>
                                                <Link
                                                    href={item.href}
                                                    className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition-colors ${
                                                        active
                                                            ? 'bg-ember/10 text-ice'
                                                            : 'text-mist hover:bg-white/[0.03] hover:text-ice'
                                                    }`}
                                                >
                                                    <item.icon
                                                        className={`h-4 w-4 shrink-0 ${active ? 'text-ember' : 'text-mist/80 group-hover:text-ice'}`}
                                                        strokeWidth={1.9}
                                                    />
                                                    <span className="flex-1 font-medium">{item.label}</span>
                                                    {active && <span className="h-1.5 w-1.5 rounded-full bg-ember" />}
                                                </Link>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        ))}
                    </nav>

                    <div className="border-t border-line/70 p-4">
                        <div className="rounded-lg border border-line/70 bg-abyss/60 p-3">
                            <div className="flex items-center gap-2">
                                <span className="live-dot" />
                                <span className="text-[11px] font-semibold tracking-wide text-ice">SISTEM AKTIF</span>
                            </div>
                            <p className="mt-1.5 text-[10px] leading-relaxed text-mist">
                                Feed BMKG &amp; PetaBencana tersinkron tiap 15 menit.
                            </p>
                            <div className="mt-2.5 flex items-center justify-between border-t border-line/60 pt-2 text-[10px] text-mist/80">
                                <span className="data">risk-engine-v1.2</span>
                                <span>WIB {clockLabel}</span>
                            </div>
                        </div>
                        <p className="mt-3 px-1 text-[10px] leading-relaxed text-mist/60">
                            Data demonstrasi bencana historis. Keputusan operasional tetap mengacu pada BMKG, BNPB, dan
                            PVMBG.
                        </p>
                    </div>
                </aside>

                <div className="flex min-w-0 flex-1 flex-col lg:pl-[264px]">
                    <header className="sticky top-0 z-30 border-b border-line/60 bg-abyss/80 backdrop-blur-md">
                        <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
                            <button
                                type="button"
                                className="rounded-md border border-line p-2 text-mist lg:hidden"
                                onClick={() => setMobileOpen(true)}
                                aria-label="Buka navigasi"
                            >
                                <Menu className="h-4 w-4" />
                            </button>

                            <div className="min-w-0 flex-1">
                                <p className="eyebrow truncate">{eyebrow}</p>
                                <h1 className="truncate text-[17px] font-semibold tracking-tight text-ice sm:text-xl">
                                    {title}
                                </h1>
                            </div>

                            <div className="hidden items-center gap-2 rounded-md border border-line/80 bg-panel/70 px-3 py-1.5 xl:flex">
                                <span className="live-dot" />
                                <span className="data text-xs text-ice">{clockLabel}</span>
                                <span className="text-[10px] font-medium text-mist">WIB</span>
                            </div>

                            <ThemeToggle />

                            {user && (
                                <div className="hidden items-center gap-2 rounded-md border border-line/80 bg-panel/70 py-1 pr-2 pl-1.5 md:flex">
                                    <span className="grid h-6 w-6 place-items-center rounded bg-ember/15 text-[9px] font-semibold text-ember">
                                        {initials}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="max-w-[130px] truncate text-[11px] leading-tight font-medium text-ice">
                                            {user.name}
                                        </p>
                                        <p className="text-[9px] leading-tight text-mist">{roleLabel[user.role]}</p>
                                    </div>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        aria-label="Keluar"
                                        title="Keluar"
                                        className="ml-1 rounded p-1 text-mist hover:bg-alert/10 hover:text-alert"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            )}

                            {user && (
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    aria-label="Keluar"
                                    className="rounded-md border border-line/80 p-2 text-mist hover:text-alert md:hidden"
                                >
                                    <LogOut className="h-4 w-4" />
                                </Link>
                            )}

                            {actions}
                        </div>
                        {subtitle && (
                            <div className="border-t border-line/40 px-4 py-2 text-xs text-mist sm:px-6">
                                {subtitle}
                            </div>
                        )}
                    </header>

                    <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6">
                        <div className="mx-auto w-full max-w-[1440px]">{children}</div>
                    </main>

                    <footer className="border-t border-line/50 px-4 py-5 sm:px-6">
                        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 text-[11px] text-mist/70 sm:flex-row">
                            <p>Pemetaan Penanggulangan Bencana Nasional — siklus pra, saat, dan pasca bencana.</p>
                            <p className="flex items-center gap-1.5">
                                <Satellite className="h-3.5 w-3.5" />
                                BMKG · PetaBencana.id · InaRISK · BNPB
                            </p>
                        </div>
                    </footer>
                </div>
            </div>

            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        type="button"
                        aria-label="Tutup navigasi"
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="absolute inset-y-0 left-0 flex w-[300px] flex-col border-r border-line bg-panel">
                        <div className="flex items-center justify-between pr-3">
                            <Brand />
                            <button
                                type="button"
                                className="rounded-md border border-line p-2 text-mist"
                                onClick={() => setMobileOpen(false)}
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <nav className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
                            {navSections.map((section) => (
                                <div key={section.label}>
                                    <p className="eyebrow px-3 pb-1.5">{section.label}</p>
                                    {section.items.map((item) => (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                                                isActive(item.href) ? 'bg-ember/10 text-ice' : 'text-mist'
                                            }`}
                                        >
                                            <item.icon className="h-4 w-4" />
                                            {item.label}
                                            <ChevronRight className="ml-auto h-3.5 w-3.5 opacity-40" />
                                        </Link>
                                    ))}
                                </div>
                            ))}
                        </nav>
                        {user && (
                            <div className="border-t border-line p-4">
                                <div className="flex items-center gap-2 pb-3">
                                    <span className="grid h-8 w-8 place-items-center rounded bg-ember/15 text-[10px] font-semibold text-ember">
                                        {initials}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-xs font-medium text-ice">{user.name}</p>
                                        <p className="text-[10px] text-mist">{roleLabel[user.role]}</p>
                                    </div>
                                    <ThemeToggle />
                                </div>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="flex w-full items-center justify-center gap-2 rounded-md border border-line px-3 py-2 text-xs text-mist hover:border-alert/40 hover:text-alert"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    Keluar
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {toast && (
                <div className="fixed right-4 bottom-4 z-[60] w-[min(380px,calc(100vw-2rem))]">
                    <div className="flex items-start gap-3 rounded-xl border border-signal/30 bg-panel-2/95 p-4 shadow-2xl shadow-black/50 backdrop-blur">
                        <Activity className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                        <p className="text-xs leading-relaxed text-ice">{toast}</p>
                        <button
                            type="button"
                            className="ml-auto text-mist hover:text-ice"
                            onClick={() => setToast(null)}
                            aria-label="Tutup notifikasi"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

function Brand() {
    return (
        <Link href="/" className="flex items-center gap-3 border-b border-line/70 px-5 py-5">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-ember/30 bg-gradient-to-br from-ember/25 to-ember/5">
                <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6 text-ember"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                >
                    <path d="M3 19h18L14 6l-3.2 5.4L8.6 8.2 3 19Z" strokeLinejoin="round" />
                    <circle cx="17.5" cy="5.5" r="1.6" fill="currentColor" stroke="none" />
                </svg>
                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-panel bg-alert" />
            </span>
            <span className="min-w-0">
                <span className="block text-[13px] leading-tight font-semibold tracking-tight text-ice">
                    Pemetaan Bencana
                </span>
                <span className="eyebrow block pt-0.5 text-[9px] text-ember/80">Nasional · Indonesia</span>
            </span>
        </Link>
    );
}
