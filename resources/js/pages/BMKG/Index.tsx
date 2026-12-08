import { useForm } from '@inertiajs/react';
import { Activity, ExternalLink, MapPin, Radio, RefreshCw, Waves } from 'lucide-react';

import AppShell from '../../components/AppShell';
import { Empty, SectionCard } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { formatDateTime, timeAgo } from '../../lib/format';
import type { BMKGEvent } from '../../types';

interface Props {
    events: BMKGEvent[];
    latest: BMKGEvent;
    felt: BMKGEvent[];
    significant: BMKGEvent[];
}

const links = [
    {
        label: 'Gempa terkini',
        href: 'https://www.bmkg.go.id/gempabumi/gempabumi-terkini.bmkg',
        detail: 'Feed M ≥ 5.0 terbaru',
    },
    {
        label: 'Gempa dirasakan',
        href: 'https://www.bmkg.go.id/gempabumi/gempabumi-dirasakan.bmkg',
        detail: 'Laporan guncangan masyarakat',
    },
    {
        label: 'Gempa signifikan',
        href: 'https://www.bmkg.go.id/gempabumi/gempabumi-signifikan.bmkg',
        detail: 'Kejadian berdampak besar',
    },
];

export default function BMKGIndex({ events, latest, felt, significant }: Props) {
    const form = useForm({});
    const auth = useAuth();
    const hasLatest = latest?.id > 0;

    return (
        <AppShell
            title="Monitoring BMKG"
            eyebrow="Sumber resmi gempa bumi"
            subtitle="Cache gempa terkini, dirasakan, dan signifikan dari data.bmkg.go.id. Sinkronisasi otomatis tiap 15 menit melalui penjadwal aplikasi."
            actions={
                auth.can.operate ? (
                    <button
                        type="button"
                        onClick={() => form.post('/bmkg/sinkron', { preserveScroll: true })}
                        disabled={form.processing}
                        className="flex items-center gap-1.5 rounded-md border border-signal/40 bg-signal/10 px-3 py-1.5 text-xs font-medium text-ice hover:bg-signal/20 disabled:opacity-50"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 text-signal ${form.processing ? 'animate-spin' : ''}`} />
                        {form.processing ? 'Menarik data…' : 'Sinkron sekarang'}
                    </button>
                ) : undefined
            }
        >
            <div className="space-y-4">
                {hasLatest && (
                    <div className="panel relative overflow-hidden p-5">
                        <div className="absolute inset-y-0 right-0 hidden w-2/5 bg-[radial-gradient(circle_at_70%_40%,rgba(251,90,106,0.16),transparent_65%)] lg:block" />
                        <div className="relative grid gap-5 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
                            <div className="flex items-center gap-4">
                                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-xl border border-alert/30 bg-alert/[0.08]">
                                    <span className="data text-2xl leading-none font-semibold text-ice">
                                        {latest.magnitude.toFixed(1)}
                                    </span>
                                    <span className="mt-1 text-[9px] tracking-wider text-mist uppercase">
                                        Magnitudo
                                    </span>
                                </div>
                                <div>
                                    <p className="eyebrow">Gempa terbaru</p>
                                    <p className="mt-1 max-w-md text-sm leading-snug font-semibold text-ice">
                                        {latest.region}
                                    </p>
                                    <p className="mt-1 flex items-center gap-1.5 text-[10px] text-mist">
                                        <MapPin className="h-3 w-3" />
                                        {latest.latitude.toFixed(2)}, {latest.longitude.toFixed(2)} · kedalaman{' '}
                                        {latest.depth_km} km
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 border-line/60 lg:border-x lg:px-5">
                                <div>
                                    <p className="eyebrow">Waktu</p>
                                    <p className="mt-0.5 text-[11px] text-ice">{formatDateTime(latest.occurred_at)}</p>
                                    <p className="text-[9px] text-mist">{timeAgo(latest.occurred_at)}</p>
                                </div>
                                <div>
                                    <p className="eyebrow">Dirasakan</p>
                                    <p className="mt-0.5 line-clamp-2 text-[11px] text-ice">{latest.felt || '—'}</p>
                                </div>
                            </div>

                            <div className="flex flex-col items-start gap-2">
                                <span
                                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                                        latest.tsunami_potential?.toLowerCase().includes('tidak')
                                            ? 'border-safe/30 bg-safe/10 text-safe'
                                            : 'border-alert/40 bg-alert/10 text-alert'
                                    }`}
                                >
                                    <Waves className="h-3.5 w-3.5" />
                                    {latest.tsunami_potential || 'Informasi tsunami belum tersedia'}
                                </span>
                                <a
                                    href="https://www.bmkg.go.id/gempabumi/gempabumi-terkini.bmkg"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-1 text-[10px] text-mist hover:text-ice"
                                >
                                    Verifikasi di BMKG <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>
                        </div>
                    </div>
                )}

                <div className="grid gap-4 xl:grid-cols-3">
                    <div className="space-y-4 xl:col-span-2">
                        <SectionCard
                            title="Feed gempa terbaru"
                            eyebrow={`${events.length} kejadian terakhir`}
                            bodyClassName="p-0"
                        >
                            {events.length === 0 ? (
                                <div className="p-4">
                                    <Empty>Belum ada data. Jalankan sinkronisasi BMKG.</Empty>
                                </div>
                            ) : (
                                <div className="max-h-[520px] overflow-y-auto">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 border-b border-line/60 bg-panel text-[9px] tracking-wider text-mist uppercase">
                                            <tr>
                                                <th className="px-4 py-2 font-medium">Waktu</th>
                                                <th className="px-4 py-2 font-medium">Wilayah</th>
                                                <th className="px-4 py-2 text-right font-medium">Mag</th>
                                                <th className="px-4 py-2 text-right font-medium">Kedalaman</th>
                                                <th className="px-4 py-2 font-medium">Potensi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-line/50">
                                            {events.map((event) => (
                                                <tr key={event.id} className="hover:bg-white/[0.015]">
                                                    <td className="px-4 py-2 text-[10px] whitespace-nowrap text-mist">
                                                        {formatDateTime(event.occurred_at)}
                                                    </td>
                                                    <td className="max-w-[280px] px-4 py-2">
                                                        <p className="truncate text-[11px] text-ice">{event.region}</p>
                                                        <p className="text-[9px] text-mist/60">
                                                            {event.latitude.toFixed(2)}, {event.longitude.toFixed(2)}
                                                        </p>
                                                    </td>
                                                    <td className="data px-4 py-2 text-right text-[11px] font-semibold text-ember">
                                                        {event.magnitude.toFixed(1)}
                                                    </td>
                                                    <td className="data px-4 py-2 text-right text-[10px] text-mist">
                                                        {event.depth_km} km
                                                    </td>
                                                    <td className="px-4 py-2 text-[9px] text-mist">
                                                        {event.tsunami_potential || '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </SectionCard>
                    </div>

                    <div className="space-y-4">
                        <SectionCard
                            title="Dirasakan"
                            eyebrow="Laporan guncangan"
                            bodyClassName="divide-y divide-line/50"
                        >
                            {felt.length === 0 && <p className="p-4 text-[10px] text-mist">Belum ada data.</p>}
                            {felt.map((event) => (
                                <div key={event.id} className="px-4 py-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-[11px] font-medium text-ice">{event.region}</p>
                                        <span className="data text-xs font-semibold text-ember">
                                            {event.magnitude.toFixed(1)}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 line-clamp-2 text-[10px] text-mist">{event.felt || '—'}</p>
                                    <p className="mt-1 text-[9px] text-mist/60">{timeAgo(event.occurred_at)}</p>
                                </div>
                            ))}
                        </SectionCard>

                        <SectionCard title="Signifikan" eyebrow="Dampak besar" bodyClassName="divide-y divide-line/50">
                            {significant.length === 0 && <p className="p-4 text-[10px] text-mist">Belum ada data.</p>}
                            {significant.map((event) => (
                                <div key={event.id} className="px-4 py-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-[11px] font-medium text-ice">{event.region}</p>
                                        <span className="data text-xs font-semibold text-ember">
                                            {event.magnitude.toFixed(1)}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[10px] text-mist">
                                        {event.depth_km} km · {formatDateTime(event.occurred_at)}
                                    </p>
                                </div>
                            ))}
                        </SectionCard>

                        <SectionCard title="Tautan resmi" eyebrow="BMKG" bodyClassName="p-0">
                            {links.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-between gap-2 border-b border-line/50 px-4 py-2.5 last:border-0 hover:bg-white/[0.02]"
                                >
                                    <div>
                                        <p className="text-[11px] font-medium text-ice">{link.label}</p>
                                        <p className="text-[10px] text-mist">{link.detail}</p>
                                    </div>
                                    <ExternalLink className="h-3.5 w-3.5 text-mist" />
                                </a>
                            ))}
                        </SectionCard>
                    </div>
                </div>

                <div className="panel flex items-start gap-3 p-4">
                    <Radio className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                    <p className="text-[10px] leading-relaxed text-mist">
                        Data gempa disimpan sebagai cache lokal agar dasbor tetap responsif dan dapat diaudit. Selalu
                        verifikasi informasi resmi pada kanal BMKG sebelum mengambil keputusan evakuasi.
                    </p>
                    <Activity className="ml-auto hidden h-4 w-4 text-mist/40 sm:block" />
                </div>
            </div>
        </AppShell>
    );
}
