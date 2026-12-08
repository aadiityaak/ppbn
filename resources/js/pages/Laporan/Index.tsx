import { router, useForm } from '@inertiajs/react';
import {
    Activity,
    ArrowUpRight,
    Clock3,
    CloudFog,
    ExternalLink,
    Flame,
    MapPin,
    Mountain,
    Radio,
    RefreshCw,
    Search,
    Waves,
    Wind,
    X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import AppShell from '../../components/AppShell';
import { Chip, Empty } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { formatDateTime, formatNumber, timeAgo } from '../../lib/format';
import type { CitizenReport } from '../../types';

interface Props {
    reports: CitizenReport[];
    byType: Record<string, number>;
    filters: { type: string; q: string };
    total: number;
}

interface TypeMeta {
    label: string;
    icon: LucideIcon;
    tone: string;
}

const typeMeta: Record<string, TypeMeta> = {
    flood: { label: 'Banjir', icon: Waves, tone: 'border-signal/30 bg-signal/10 text-signal' },
    fire: { label: 'Kebakaran', icon: Flame, tone: 'border-ember/30 bg-ember/10 text-ember' },
    earthquake: { label: 'Gempa', icon: Activity, tone: 'border-alert/30 bg-alert/10 text-alert' },
    volcano: { label: 'Gunung Api', icon: Mountain, tone: 'border-ember/30 bg-ember/10 text-ember' },
    wind: { label: 'Angin Kencang', icon: Wind, tone: 'border-line bg-panel-2 text-mist' },
    haze: { label: 'Kabut Asap', icon: CloudFog, tone: 'border-line bg-panel-2 text-mist' },
};

const statusMeta: Record<string, { label: string; tone: string }> = {
    confirmed: { label: 'Terkonfirmasi', tone: 'border-safe/30 bg-safe/10 text-safe' },
    verified: { label: 'Terverifikasi', tone: 'border-safe/30 bg-safe/10 text-safe' },
    unverified: { label: 'Belum terverifikasi', tone: 'border-line bg-panel-2 text-mist' },
};

function metaForType(type: string): TypeMeta {
    return (
        typeMeta[type] ?? { label: type.replaceAll('_', ' '), icon: Radio, tone: 'border-line bg-panel-2 text-mist' }
    );
}

export default function LaporanIndex({ reports, byType, filters, total }: Props) {
    const [type, setType] = useState(filters.type ?? '');
    const [q, setQ] = useState(filters.q ?? '');
    const form = useForm({});
    const auth = useAuth();

    useEffect(() => {
        setType(filters.type ?? '');
        setQ(filters.q ?? '');
    }, [filters.type, filters.q]);

    const isFiltered = type !== '' || q.trim() !== '';
    const orderedTypes = [
        ...Object.keys(typeMeta).filter((key) => byType[key] !== undefined),
        ...Object.keys(byType).filter((key) => !(key in typeMeta)),
    ];

    const apply = (nextType: string, nextQuery: string) => {
        const params: Record<string, string> = {};
        if (nextType) params.type = nextType;
        if (nextQuery) params.q = nextQuery;
        router.get('/laporan', params, { preserveState: true, preserveScroll: true });
    };

    const reset = () => {
        setType('');
        setQ('');
        apply('', '');
    };

    const clearSearch = () => {
        setQ('');
        apply(type, '');
    };

    return (
        <AppShell
            title="Laporan Warga"
            eyebrow="Urun daya PetaBencana.id"
            subtitle={`${formatNumber(total)} laporan sipil tersimpan, diperbarui tiap 15 menit. Pantau banjir, kebakaran, gempa, kabut asap, angin kencang, dan aktivitas gunung api.`}
            actions={
                auth.can.operate ? (
                    <button
                        type="button"
                        onClick={() => form.post('/laporan/sinkron', { preserveScroll: true })}
                        disabled={form.processing}
                        className="flex items-center gap-1.5 rounded-md border border-signal/40 bg-signal/10 px-3 py-1.5 text-xs font-medium text-ice hover:bg-signal/20 disabled:opacity-50"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 text-signal ${form.processing ? 'animate-spin' : ''}`} />
                        {form.processing ? 'Menarik laporan…' : 'Sinkron laporan'}
                    </button>
                ) : undefined
            }
        >
            <div className="space-y-3.5">
                <section className="panel overflow-hidden">
                    <div className="space-y-3 p-3.5">
                        <form
                            role="search"
                            className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-abyss px-3 py-2 transition-colors focus-within:border-signal/60 focus-within:ring-2 focus-within:ring-signal/10"
                            onSubmit={(event) => {
                                event.preventDefault();
                                apply(type, q);
                            }}
                        >
                            <Search className="h-3.5 w-3.5 shrink-0 text-mist" />
                            <input
                                value={q}
                                onChange={(event) => setQ(event.target.value)}
                                placeholder="Cari judul atau isi laporan…"
                                aria-label="Cari laporan warga"
                                autoComplete="off"
                                spellCheck={false}
                                className="min-w-0 flex-1 bg-transparent text-xs text-ice placeholder:text-mist/50 focus:outline-none"
                            />
                            {q && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    aria-label="Hapus pencarian"
                                    className="rounded p-0.5 text-mist transition-colors hover:text-ice"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                            <button
                                type="submit"
                                className="shrink-0 rounded-md border border-line bg-panel px-2.5 py-1 text-[10px] font-medium text-ice transition-colors hover:border-signal/40 hover:text-signal"
                            >
                                Cari
                            </button>
                        </form>

                        <div className="flex flex-wrap gap-1.5">
                            <div className="shrink-0">
                                <Chip
                                    active={type === ''}
                                    onClick={() => {
                                        setType('');
                                        apply('', q);
                                    }}
                                >
                                    Semua
                                    <span className="data ml-1 text-[9px] opacity-60">{formatNumber(total)}</span>
                                </Chip>
                            </div>
                            {orderedTypes.map((key) => (
                                <div key={key} className="shrink-0">
                                    <Chip
                                        active={type === key}
                                        onClick={() => {
                                            const next = type === key ? '' : key;
                                            setType(next);
                                            apply(next, q);
                                        }}
                                    >
                                        {metaForType(key).label}
                                        <span className="data ml-1 text-[9px] opacity-60">{byType[key]}</span>
                                    </Chip>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 bg-panel-2/40 px-3.5 py-2 text-[10px] text-mist">
                        <p>
                            Menampilkan{' '}
                            <span className="data font-semibold text-ice">{formatNumber(reports.length)}</span> dari{' '}
                            <span className="data">{formatNumber(total)}</span> laporan
                        </p>
                        <div className="flex items-center gap-2">
                            {isFiltered && (
                                <button
                                    type="button"
                                    onClick={reset}
                                    className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-signal transition-colors hover:text-ice"
                                >
                                    <X className="h-3 w-3" />
                                    Hapus filter
                                </button>
                            )}
                            <span className="hidden text-mist/60 sm:inline">Terbaru lebih dulu</span>
                        </div>
                    </div>
                </section>

                {reports.length === 0 ? (
                    <div className="panel p-4">
                        <Empty>
                            <div className="flex flex-col items-center gap-3">
                                <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-panel-2">
                                    <Search className="h-4 w-4" />
                                </span>
                                <div>
                                    <p className="text-xs font-medium text-ice">Tidak ada laporan yang cocok</p>
                                    <p className="mt-1 text-[10px] text-mist">
                                        Ubah kata kunci atau pilih jenis laporan lain.
                                    </p>
                                </div>
                                {isFiltered && (
                                    <button
                                        type="button"
                                        onClick={reset}
                                        className="rounded-md border border-line px-3 py-1.5 text-[10px] font-medium text-ice transition-colors hover:border-signal/40 hover:text-signal"
                                    >
                                        Hapus filter
                                    </button>
                                )}
                            </div>
                        </Empty>
                    </div>
                ) : (
                    <div className="grid items-start gap-3 lg:grid-cols-2">
                        {reports.map((report) => {
                            const typeInfo = metaForType(report.report_type);
                            const status = statusMeta[report.report_status] ?? {
                                label: report.report_status.replaceAll('_', ' '),
                                tone: 'border-line bg-panel-2 text-mist',
                            };
                            const TypeIcon = typeInfo.icon;
                            const locationUrl = `https://www.openstreetmap.org/?mlat=${report.latitude}&mlon=${report.longitude}#map=13/${report.latitude}/${report.longitude}`;

                            return (
                                <article key={report.id} className="panel flex flex-col overflow-hidden">
                                    <div className="p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase ${typeInfo.tone}`}
                                                >
                                                    <TypeIcon className="h-3 w-3" />
                                                    {typeInfo.label}
                                                </span>
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-[9px] font-medium ${status.tone}`}
                                                >
                                                    <span className="h-1 w-1 rounded-full bg-current" />
                                                    {status.label}
                                                </span>
                                            </div>
                                            <span className="flex shrink-0 items-center gap-1 pt-0.5 text-[9px] text-mist">
                                                <Clock3 className="h-3 w-3" />
                                                {timeAgo(report.reported_at)}
                                            </span>
                                        </div>

                                        <h2 className="mt-2.5 line-clamp-2 text-[13px] leading-snug font-semibold text-ice">
                                            {report.title}
                                        </h2>
                                        <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-mist">
                                            {report.text}
                                        </p>
                                    </div>

                                    {report.image_url && (
                                        <img
                                            src={report.image_url}
                                            alt={`Foto laporan: ${report.title}`}
                                            loading="lazy"
                                            className="h-40 w-full border-t border-line/60 object-cover"
                                        />
                                    )}

                                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-line/60 px-4 py-3">
                                        <div className="min-w-0">
                                            <p className="flex items-center gap-1.5 truncate text-[10px] font-medium text-ice">
                                                <MapPin className="h-3 w-3 shrink-0 text-mist" />
                                                {report.province?.name ?? 'Indonesia'}
                                            </p>
                                            <p className="mt-0.5 text-[9px] text-mist/70">
                                                {formatDateTime(report.reported_at)}
                                            </p>
                                        </div>
                                        <a
                                            href={locationUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            title={`Buka ${report.latitude.toFixed(3)}, ${report.longitude.toFixed(3)} di OpenStreetMap`}
                                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line px-2 py-1 text-[9px] font-medium text-mist transition-colors hover:border-signal/40 hover:text-signal"
                                        >
                                            Lokasi
                                            <ArrowUpRight className="h-3 w-3" />
                                        </a>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-signal/25 bg-signal/10">
                            <Radio className="h-4 w-4 text-signal" />
                        </span>
                        <div>
                            <p className="text-[11px] font-medium text-ice">Laporan warga adalah indikator awal</p>
                            <p className="mt-0.5 text-[10px] leading-relaxed text-mist">
                                Bukan konfirmasi resmi. Gunakan bersama data BMKG, BNPB, dan pemerintah daerah sebelum
                                mengambil tindakan.
                            </p>
                        </div>
                    </div>
                    <a
                        href="https://petabencana.id/map"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-line bg-panel px-3 py-2 text-[10px] font-medium text-mist transition-colors hover:text-ice"
                    >
                        Buka PetaBencana <ExternalLink className="h-3 w-3" />
                    </a>
                </div>
            </div>
        </AppShell>
    );
}
