import { router } from '@inertiajs/react';
import { CalendarDays, Filter, MapPin, Search, TriangleAlert, Users } from 'lucide-react';
import { useState } from 'react';

import AppShell from '../../components/AppShell';
import { Empty, RiskBadge, SectionCard } from '../../components/ui';
import { compactNumber, cycleLabel, formatDateTime, formatNumber } from '../../lib/format';
import type { Disaster, DisasterType } from '../../types';

interface Props {
    disasters: Disaster[];
    types: DisasterType[];
    byType: Record<string, number>;
    filters: { type: string; cycle: string; status: string; q: string };
    total: number;
}

const statuses = ['', 'waspada', 'siaga', 'tanggap', 'terkendali', 'selesai'];
const cycles = ['', 'pra', 'saat', 'pasca'];

export default function BencanaIndex({ disasters, types, byType, filters, total }: Props) {
    const [type, setType] = useState(filters.type ?? '');
    const [cycle, setCycle] = useState(filters.cycle ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [q, setQ] = useState(filters.q ?? '');

    const apply = (next: { type?: string; cycle?: string; status?: string; q?: string }) => {
        const params: Record<string, string> = {};
        const values = { type, cycle, status, q, ...next };
        if (values.type) params.type = values.type;
        if (values.cycle) params.cycle = values.cycle;
        if (values.status) params.status = values.status;
        if (values.q) params.q = values.q;
        router.get('/bencana', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const affected = disasters.reduce((sum, disaster) => sum + disaster.affected_population, 0);
    const active = disasters.filter((disaster) => ['waspada', 'siaga', 'tanggap'].includes(disaster.status)).length;

    return (
        <AppShell
            title="Data Bencana"
            eyebrow="Katalog kejadian nasional"
            subtitle="Arsip 17 jenis bencana pada siklus pra, saat, dan pasca bencana — terhubung dengan provinsi, gunung api, dan data korban."
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Stat icon={TriangleAlert} label="Kejadian (filter)" value={String(disasters.length)} />
                    <Stat icon={CalendarDays} label="Total arsip" value={String(total)} />
                    <Stat icon={Users} label="Warga terdampak" value={compactNumber(affected)} />
                    <Stat icon={MapPin} label="Aktif ditangani" value={String(active)} />
                </div>

                <div className="panel p-3">
                    <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                        <form
                            className="flex flex-1 items-center gap-2 rounded-md border border-line bg-abyss px-3 py-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                apply({ q });
                            }}
                        >
                            <Search className="h-3.5 w-3.5 text-mist" />
                            <input
                                value={q}
                                onChange={(event) => setQ(event.target.value)}
                                placeholder="Cari judul atau deskripsi kejadian…"
                                className="w-full bg-transparent text-xs text-ice placeholder:text-mist/50 focus:outline-none"
                            />
                        </form>

                        <div className="flex flex-wrap items-center gap-2">
                            <Filter className="h-3.5 w-3.5 text-mist" />
                            <select
                                value={type}
                                onChange={(event) => {
                                    setType(event.target.value);
                                    apply({ type: event.target.value });
                                }}
                                className="rounded-md border border-line bg-abyss px-2 py-1.5 text-[11px] text-ice outline-none"
                            >
                                <option value="">Semua jenis</option>
                                {types.map((item) => (
                                    <option key={item.id} value={item.code}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={cycle}
                                onChange={(event) => {
                                    setCycle(event.target.value);
                                    apply({ cycle: event.target.value });
                                }}
                                className="rounded-md border border-line bg-abyss px-2 py-1.5 text-[11px] text-ice outline-none"
                            >
                                {cycles.map((item) => (
                                    <option key={item || 'all'} value={item}>
                                        {item ? cycleLabel[item] : 'Semua siklus'}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={status}
                                onChange={(event) => {
                                    setStatus(event.target.value);
                                    apply({ status: event.target.value });
                                }}
                                className="rounded-md border border-line bg-abyss px-2 py-1.5 text-[11px] text-ice outline-none"
                            >
                                {statuses.map((item) => (
                                    <option key={item || 'all'} value={item}>
                                        {item ? item.charAt(0).toUpperCase() + item.slice(1) : 'Semua status'}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line/60 pt-3">
                        {types.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                    const next = type === item.code ? '' : item.code;
                                    setType(next);
                                    apply({ type: next });
                                }}
                                className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] transition-colors ${
                                    type === item.code
                                        ? 'border-ember/50 bg-ember/10 text-ice'
                                        : 'border-line bg-white/[0.02] text-mist hover:text-ice'
                                }`}
                            >
                                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                                {item.name}
                                <span className="data text-[9px] text-mist/70">{byType[item.code] ?? 0}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <SectionCard
                    title="Daftar kejadian"
                    eyebrow="Diurutkan dari yang terbaru"
                    action={<span className="text-[10px] text-mist">{disasters.length} baris</span>}
                    bodyClassName="p-0"
                >
                    {disasters.length === 0 ? (
                        <div className="p-4">
                            <Empty>Tidak ada kejadian dengan filter ini.</Empty>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[860px] text-left">
                                <thead className="border-b border-line/60 bg-white/[0.02] text-[9px] tracking-wider text-mist uppercase">
                                    <tr>
                                        <th className="px-4 py-2 font-medium">Kejadian</th>
                                        <th className="px-4 py-2 font-medium">Jenis</th>
                                        <th className="px-4 py-2 font-medium">Wilayah</th>
                                        <th className="px-4 py-2 font-medium">Waktu</th>
                                        <th className="px-4 py-2 text-right font-medium">Terdampak</th>
                                        <th className="px-4 py-2 text-right font-medium">Mengungsi</th>
                                        <th className="px-4 py-2 text-right font-medium">Korban</th>
                                        <th className="px-4 py-2 font-medium">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/50">
                                    {disasters.map((disaster) => (
                                        <tr key={disaster.id} className="align-top hover:bg-white/[0.015]">
                                            <td className="px-4 py-3">
                                                <p className="text-[11px] font-medium text-ice">{disaster.title}</p>
                                                <p className="mt-0.5 line-clamp-1 max-w-[280px] text-[10px] text-mist/70">
                                                    {disaster.description}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center gap-1.5 text-[10px] text-mist">
                                                    <span
                                                        className="h-1.5 w-1.5 rounded-full"
                                                        style={{
                                                            backgroundColor: disaster.disaster_type?.color ?? '#8da2bb',
                                                        }}
                                                    />
                                                    {disaster.disaster_type?.name ?? '—'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-[10px] text-ice">{disaster.province?.name ?? '—'}</p>
                                                <p className="mt-0.5 text-[9px] text-mist">{disaster.location_name}</p>
                                            </td>
                                            <td className="px-4 py-3">
                                                <p className="text-[10px] text-mist">
                                                    {formatDateTime(disaster.started_at)}
                                                </p>
                                                <p className="mt-0.5 text-[9px] text-mist/60">
                                                    {cycleLabel[disaster.cycle] ?? disaster.cycle}
                                                </p>
                                            </td>
                                            <td className="data px-4 py-3 text-right text-[11px] text-ice">
                                                {formatNumber(disaster.affected_population)}
                                            </td>
                                            <td className="data px-4 py-3 text-right text-[11px] text-mist">
                                                {formatNumber(disaster.displaced_population)}
                                            </td>
                                            <td className="data px-4 py-3 text-right text-[11px] text-mist">
                                                {formatNumber(disaster.casualties)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <RiskBadge level={disaster.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>
            </div>
        </AppShell>
    );
}

function Stat({ icon: Icon, label, value }: { icon: typeof TriangleAlert; label: string; value: string }) {
    return (
        <div className="panel flex items-center gap-3 px-3 py-2.5">
            <Icon className="h-4 w-4 text-mist" />
            <div>
                <p className="data text-lg leading-none font-semibold text-ice">{value}</p>
                <p className="mt-1 text-[10px] text-mist">{label}</p>
            </div>
        </div>
    );
}
