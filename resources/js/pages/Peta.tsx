import { Link } from '@inertiajs/react';
import { ArrowUpRight, Layers, Mountain, Radio, Satellite, TriangleAlert } from 'lucide-react';

import AppShell from '../components/AppShell';
import MapCanvas from '../components/MapCanvas';
import { Empty, RiskBadge, SectionCard } from '../components/ui';
import { compactNumber, formatNumber, timeAgo } from '../lib/format';
import type { MapData, Summary } from '../types';

interface Props {
    map: MapData;
    summary: Summary;
}

export default function Peta({ map, summary }: Props) {
    const priority = map.predictions.slice(0, 6);
    const activeDisasters = map.disasters.filter((disaster) =>
        ['waspada', 'siaga', 'tanggap'].includes(disaster.status),
    );

    return (
        <AppShell
            title="Peta Nasional"
            eyebrow="Geospatial command view"
            subtitle="Batas 38 provinsi, indeks risiko, gunung api, jalur evakuasi, pengungsian, dan laporan warga dalam satu layar."
            actions={
                <div className="flex items-center gap-2 rounded-md border border-line bg-panel/70 px-2.5 py-1.5 text-[10px] text-mist">
                    <Satellite className="h-3.5 w-3.5 text-signal" />
                    <span className="hidden sm:inline">38 provinsi · data live 15 menit</span>
                </div>
            }
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <MiniStat icon={TriangleAlert} label="Kejadian aktif" value={String(activeDisasters.length)} />
                    <MiniStat icon={Mountain} label="Gunung siaga" value={String(summary.volcanoes_siaga)} />
                    <MiniStat icon={Layers} label="Prediksi tinggi" value={String(summary.high_risk)} />
                    <MiniStat icon={Radio} label="Laporan warga" value={String(summary.reports_24h)} />
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
                    <MapCanvas data={map} height={640} />

                    <div className="space-y-4">
                        <SectionCard
                            title="Fokus risiko"
                            eyebrow="Prediksi skor tertinggi"
                            bodyClassName="divide-y divide-line/50"
                            action={
                                <Link href="/prediksi" className="text-[11px] text-mist hover:text-ice">
                                    Semua →
                                </Link>
                            }
                        >
                            {priority.length === 0 && <Empty>Belum ada prediksi aktif.</Empty>}
                            {priority.map((prediction) => (
                                <Link
                                    key={prediction.id}
                                    href={`/prediksi/${prediction.id}`}
                                    className="block px-4 py-2.5 transition-colors hover:bg-white/[0.02]"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-[11px] font-medium text-ice">{prediction.title}</p>
                                        <span className="data text-xs font-semibold text-ice">
                                            {prediction.risk_score}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex items-center justify-between gap-2">
                                        <p className="truncate text-[10px] text-mist">
                                            {prediction.province?.name} · {prediction.confidence}% keyakinan
                                        </p>
                                        <RiskBadge level={prediction.risk_level} />
                                    </div>
                                </Link>
                            ))}
                        </SectionCard>

                        <SectionCard title="Sumber & metode" eyebrow="Transparansi data" bodyClassName="space-y-3 p-4">
                            <FeedRow name="BMKG" detail="Gempa terkini, dirasakan, signifikan" live />
                            <FeedRow name="PetaBencana.id" detail="Laporan urun daya warga" live />
                            <FeedRow name="PVMBG / InaRISK" detail="Status gunung api & indeks risiko" live />
                            <p className="border-t border-line/60 pt-3 text-[10px] leading-relaxed text-mist/70">
                                Skor prediksi dihitung mesin aturan deterministik (status gunung, kegempaan, laporan
                                warga, keterpaparan penduduk, kesiapsiagaan) dan dapat diperkaya oleh LLM opsional.
                                Keputusan lapangan tetap mengacu pada instansi resmi.
                            </p>
                        </SectionCard>
                    </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    <SectionCard
                        title="Kejadian terbaru"
                        eyebrow="Peta & arsip bencana"
                        bodyClassName="divide-y divide-line/50"
                    >
                        {activeDisasters.slice(0, 5).map((disaster) => (
                            <div key={disaster.id} className="px-4 py-2.5">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="truncate text-[11px] font-medium text-ice">{disaster.title}</p>
                                    <span className="shrink-0 text-[9px] text-mist">{disaster.status}</span>
                                </div>
                                <p className="mt-0.5 text-[10px] text-mist">
                                    {formatNumber(disaster.affected_population)} jiwa terdampak ·{' '}
                                    {disaster.province?.name}
                                </p>
                            </div>
                        ))}
                    </SectionCard>

                    <SectionCard
                        title="Gunung api terpantau"
                        eyebrow="Status PVMBG"
                        bodyClassName="divide-y divide-line/50"
                    >
                        {map.volcanoes
                            .slice()
                            .sort((a, b) => b.status_level - a.status_level)
                            .slice(0, 5)
                            .map((volcano) => (
                                <Link
                                    key={volcano.id}
                                    href={`/gunung/${volcano.id}`}
                                    className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-white/[0.02]"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-[11px] font-medium text-ice">{volcano.name}</p>
                                        <p className="text-[10px] text-mist">
                                            {compactNumber(volcano.population_at_risk)} jiwa terpapar
                                        </p>
                                    </div>
                                    <span className="shrink-0 text-[10px] font-semibold text-ember">
                                        {volcano.status_label}
                                    </span>
                                </Link>
                            ))}
                    </SectionCard>

                    <SectionCard
                        title="Laporan warga terbaru"
                        eyebrow="PetaBencana.id"
                        bodyClassName="divide-y divide-line/50"
                        action={
                            <Link
                                href="/laporan"
                                className="flex items-center gap-1 text-[11px] text-ember hover:underline"
                            >
                                Semua <ArrowUpRight className="h-3 w-3" />
                            </Link>
                        }
                    >
                        {map.reports.slice(0, 5).map((report) => (
                            <div key={report.id} className="px-4 py-2.5">
                                <p className="line-clamp-1 text-[11px] font-medium text-ice">{report.title}</p>
                                <p className="mt-0.5 text-[10px] text-mist">
                                    {report.report_type} · {timeAgo(report.reported_at)}
                                </p>
                            </div>
                        ))}
                    </SectionCard>
                </div>
            </div>
        </AppShell>
    );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof TriangleAlert; label: string; value: string }) {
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

function FeedRow({ name, detail, live = false }: { name: string; detail: string; live?: boolean }) {
    return (
        <div className="flex items-start gap-2">
            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${live ? 'bg-safe' : 'bg-mist'}`} />
            <div>
                <p className="text-[11px] font-medium text-ice">{name}</p>
                <p className="text-[10px] text-mist">{detail}</p>
            </div>
        </div>
    );
}
