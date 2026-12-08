import { Link } from '@inertiajs/react';
import { Activity, HeartPulse, Home, MapPin, TriangleAlert, Users } from 'lucide-react';

import AppShell from '../../components/AppShell';
import { Empty, SectionCard, StatCard } from '../../components/ui';
import { compactNumber, formatDateTime, formatNumber } from '../../lib/format';
import type { Disaster } from '../../types';

interface ProvinceImpact {
    name: string;
    affected: number;
    displaced: number;
    casualties: number;
    events: number;
}

interface TypeImpact {
    name: string;
    code: string;
    affected: number;
    events: number;
}

interface Props {
    disasters: Disaster[];
    provinces: ProvinceImpact[];
    types: TypeImpact[];
    affected: number;
    displaced: number;
    casualties: number;
    events: number;
}

const palette = ['#ff8a3d', '#fb5a6a', '#38bdf8', '#fcd34d', '#34d399', '#a78bfa', '#f472b6', '#8da2bb'];

export default function DampakIndex({ disasters, provinces, types, affected, displaced, casualties, events }: Props) {
    const maxProvince = provinces[0]?.affected ?? 1;
    const totalTypeAffected = types.reduce((sum, item) => sum + item.affected, 0) || 1;

    let cursor = 0;
    const segments = types.slice(0, 6).map((item, index) => {
        const share = (item.affected / totalTypeAffected) * 100;
        const segment = { ...item, share, color: palette[index % palette.length], start: cursor };
        cursor += share;

        return segment;
    });

    const gradient = segments
        .map((segment) => `${segment.color} ${segment.start}% ${segment.start + segment.share}%`)
        .join(', ');

    return (
        <AppShell
            title="Warga Terdampak"
            eyebrow="Dampak kemanusiaan"
            subtitle="Akumulasi penduduk terdampak, pengungsi, korban jiwa, dan sebaran wilayah dari kejadian bencana yang tercatat."
        >
            <div className="space-y-4">
                <div className="panel relative overflow-hidden p-5">
                    <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_70%_40%,rgba(255,138,61,0.16),transparent_65%)] lg:block" />
                    <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <p className="eyebrow">Total penduduk terdampak</p>
                            <p className="data mt-2 text-4xl font-semibold tracking-tight text-ice sm:text-5xl">
                                {formatNumber(affected)}
                                <span className="ml-2 text-sm font-normal text-mist">jiwa</span>
                            </p>
                            <p className="mt-2 max-w-xl text-xs leading-relaxed text-mist">
                                Dari {events} kejadian bencana terdata. Termasuk pengungsian, korban luka, dan kelompok
                                rentan yang membutuhkan intervensi lintas klaster.
                            </p>
                        </div>
                        <div className="flex gap-6">
                            <div>
                                <p className="eyebrow">Mengungsi</p>
                                <p className="data mt-1 text-xl font-semibold text-signal">
                                    {compactNumber(displaced)}
                                </p>
                            </div>
                            <div>
                                <p className="eyebrow">Korban jiwa</p>
                                <p className="data mt-1 text-xl font-semibold text-alert">
                                    {compactNumber(casualties)}
                                </p>
                            </div>
                            <div>
                                <p className="eyebrow">Kejadian</p>
                                <p className="data mt-1 text-xl font-semibold text-ice">{events}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        label="Rata-rata per kejadian"
                        value={compactNumber(events ? Math.round(affected / events) : 0)}
                        icon={Users}
                        footnote="jiwa terdampak"
                    />
                    <StatCard
                        label="Rasio pengungsian"
                        value={`${affected ? Math.round((displaced / affected) * 100) : 0}%`}
                        icon={Home}
                        tone="signal"
                        footnote="dari total terdampak"
                    />
                    <StatCard
                        label="Provinsi terdampak"
                        value={String(provinces.length)}
                        icon={MapPin}
                        footnote="wilayah administratif"
                    />
                    <StatCard
                        label="Jenis bencana"
                        value={String(types.length)}
                        icon={TriangleAlert}
                        tone="ember"
                        footnote="kategori kejadian"
                    />
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                    <SectionCard title="Provinsi paling terdampak" eyebrow="Akumulasi jiwa terdampak">
                        {provinces.length === 0 && <Empty>Belum ada data dampak.</Empty>}
                        <div className="space-y-3">
                            {provinces.slice(0, 10).map((province) => (
                                <div key={province.name}>
                                    <div className="flex items-center justify-between gap-2 text-[11px]">
                                        <p className="truncate font-medium text-ice">{province.name}</p>
                                        <span className="data text-mist">{formatNumber(province.affected)}</span>
                                    </div>
                                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/[0.05]">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-ember/70 to-alert/80"
                                            style={{
                                                width: `${Math.max(3, (province.affected / maxProvince) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="mt-1 text-[9px] text-mist/70">
                                        {province.events} kejadian · {formatNumber(province.displaced)} mengungsi ·{' '}
                                        {formatNumber(province.casualties)} korban jiwa
                                    </p>
                                </div>
                            ))}
                        </div>
                    </SectionCard>

                    <SectionCard title="Komposisi jenis bencana" eyebrow="Pangsa warga terdampak">
                        <div className="flex flex-col items-center gap-5 sm:flex-row">
                            <div
                                className="relative h-[168px] w-[168px] shrink-0 rounded-full"
                                style={{ background: `conic-gradient(${gradient || '#1b2839 0% 100%'})` }}
                            >
                                <div className="absolute inset-[22px] flex flex-col items-center justify-center rounded-full border border-line bg-panel">
                                    <p className="data text-lg font-semibold text-ice">{compactNumber(affected)}</p>
                                    <p className="text-[9px] text-mist">jiwa</p>
                                </div>
                            </div>
                            <div className="w-full space-y-2">
                                {segments.map((segment) => (
                                    <div key={segment.code} className="flex items-center gap-2 text-[10px]">
                                        <span
                                            className="h-2 w-2 shrink-0 rounded-sm"
                                            style={{ backgroundColor: segment.color }}
                                        />
                                        <span className="min-w-0 flex-1 truncate text-mist">{segment.name}</span>
                                        <span className="data text-ice">{segment.share.toFixed(0)}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-line/60 pt-3">
                            {types.slice(0, 4).map((type) => (
                                <div
                                    key={type.code}
                                    className="rounded border border-line/60 bg-white/[0.02] px-2.5 py-2"
                                >
                                    <p className="truncate text-[10px] text-mist">{type.name}</p>
                                    <p className="data mt-0.5 text-sm text-ice">{compactNumber(type.affected)}</p>
                                    <p className="text-[9px] text-mist/60">{type.events} kejadian</p>
                                </div>
                            ))}
                        </div>
                    </SectionCard>
                </div>

                <SectionCard
                    title="Kejadian dengan dampak terbesar"
                    eyebrow="Diurutkan berdasarkan jumlah terdampak"
                    action={
                        <Link href="/bencana" className="text-[11px] text-mist hover:text-ice">
                            Katalog →
                        </Link>
                    }
                    bodyClassName="p-0"
                >
                    {disasters.length === 0 ? (
                        <div className="p-4">
                            <Empty>Belum ada data kejadian.</Empty>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left">
                                <thead className="border-b border-line/60 bg-white/[0.02] text-[9px] tracking-wider text-mist uppercase">
                                    <tr>
                                        <th className="px-4 py-2 font-medium">Kejadian</th>
                                        <th className="px-4 py-2 font-medium">Jenis</th>
                                        <th className="px-4 py-2 font-medium">Provinsi</th>
                                        <th className="px-4 py-2 font-medium">Waktu</th>
                                        <th className="px-4 py-2 text-right font-medium">Terdampak</th>
                                        <th className="px-4 py-2 text-right font-medium">Mengungsi</th>
                                        <th className="px-4 py-2 text-right font-medium">Korban</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/50">
                                    {disasters.slice(0, 20).map((disaster) => (
                                        <tr key={disaster.id} className="hover:bg-white/[0.015]">
                                            <td className="px-4 py-2.5 text-[11px] text-ice">{disaster.title}</td>
                                            <td className="px-4 py-2.5">
                                                <span className="flex items-center gap-1.5 text-[10px] text-mist">
                                                    <span
                                                        className="h-1.5 w-1.5 rounded-full"
                                                        style={{
                                                            backgroundColor: disaster.disaster_type?.color ?? '#8da2bb',
                                                        }}
                                                    />
                                                    {disaster.disaster_type?.name}
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-[10px] text-mist">
                                                {disaster.province?.name}
                                            </td>
                                            <td className="px-4 py-2.5 text-[10px] text-mist">
                                                {formatDateTime(disaster.started_at)}
                                            </td>
                                            <td className="data px-4 py-2.5 text-right text-[11px] text-ice">
                                                {formatNumber(disaster.affected_population)}
                                            </td>
                                            <td className="data px-4 py-2.5 text-right text-[11px] text-mist">
                                                {formatNumber(disaster.displaced_population)}
                                            </td>
                                            <td className="data px-4 py-2.5 text-right text-[11px] text-mist">
                                                {formatNumber(disaster.casualties)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>

                <div className="panel flex items-start gap-3 p-4">
                    <HeartPulse className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
                    <p className="text-[10px] leading-relaxed text-mist">
                        Kelompok rentan — balita, lansia, ibu hamil, dan penyandang disabilitas — diprioritaskan dalam
                        distribusi logistik, layanan kesehatan, dan perlindungan di titik pengungsian. Angka pada
                        halaman ini merupakan data demonstrasi yang diselaraskan dengan pola kejadian InaRISK.
                    </p>
                    <Activity className="ml-auto hidden h-4 w-4 text-mist/40 sm:block" />
                </div>
            </div>
        </AppShell>
    );
}
