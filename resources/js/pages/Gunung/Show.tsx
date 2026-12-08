import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    CalendarClock,
    ExternalLink,
    Home,
    MapPin,
    Mountain,
    Route as RouteIcon,
    ShieldAlert,
    TriangleAlert,
    Users,
} from 'lucide-react';

import AppShell from '../../components/AppShell';
import MapCanvas from '../../components/MapCanvas';
import { Empty, Progress, RiskBadge, SectionCard } from '../../components/ui';
import { compactNumber, formatDateTime, formatNumber } from '../../lib/format';
import type { Disaster, EvacuationRoute, MapData, Mitigation, Prediction, Shelter, Volcano } from '../../types';

interface Props {
    volcano: Volcano;
    map: MapData;
    routes: EvacuationRoute[];
    shelters: Shelter[];
    predictions: Prediction[];
    disasters: Disaster[];
    mitigations: Mitigation[];
}

export default function GunungShow({ volcano, map, routes, shelters, predictions, disasters, mitigations }: Props) {
    const totalCapacity = shelters.reduce((sum, shelter) => sum + shelter.capacity, 0);
    const totalOccupancy = shelters.reduce((sum, shelter) => sum + shelter.occupancy, 0);
    const coverage = volcano.population_at_risk
        ? Math.min(100, Math.round((totalCapacity / volcano.population_at_risk) * 100))
        : 0;
    const topPrediction = predictions[0];

    return (
        <AppShell
            title={volcano.name}
            eyebrow={`${volcano.volcano_type} · ${volcano.province?.name ?? ''}`}
            subtitle={`Status ${volcano.status_label} · ${volcano.elevation_m} mdpl · KRB ${volcano.krb_radius_km} km · letusan terakhir ${volcano.last_eruption || 'tidak tercatat'}`}
            actions={
                <Link
                    href="/gunung"
                    className="flex items-center gap-1.5 rounded-md border border-line bg-panel/70 px-2.5 py-1.5 text-[11px] text-mist hover:text-ice"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Semua gunung
                </Link>
            }
        >
            <div className="space-y-4">
                <div className="panel grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                                    volcano.status_level >= 4
                                        ? 'border-alert/40 bg-alert/10 text-alert'
                                        : volcano.status_level === 3
                                          ? 'border-ember/40 bg-ember/10 text-ember'
                                          : 'border-amber-300/30 bg-amber-300/10 text-amber-300'
                                }`}
                            >
                                Status {volcano.status_label}
                            </span>
                            <span className="rounded border border-line bg-white/[0.02] px-2 py-0.5 text-[10px] text-mist">
                                KRB {volcano.krb_radius_km} km
                            </span>
                            <span className="rounded border border-line bg-white/[0.02] px-2 py-0.5 text-[10px] text-mist">
                                {volcano.volcano_type}
                            </span>
                        </div>
                        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-mist">{volcano.description}</p>

                        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[10px] text-mist">
                            <span className="flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                {volcano.latitude.toFixed(3)}, {volcano.longitude.toFixed(3)}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Mountain className="h-3.5 w-3.5" />
                                {volcano.elevation_m} mdpl
                            </span>
                            <span className="flex items-center gap-1.5">
                                <CalendarClock className="h-3.5 w-3.5" />
                                Letusan {volcano.last_eruption || '—'}
                            </span>
                        </div>
                    </div>

                    {topPrediction ? (
                        <Link
                            href={`/prediksi/${topPrediction.id}`}
                            className="flex items-center gap-4 rounded-lg border border-ember/30 bg-ember/[0.06] px-4 py-3 transition-colors hover:bg-ember/10"
                        >
                            <div>
                                <p className="eyebrow">Prediksi aktif</p>
                                <p className="mt-1 text-xs font-semibold text-ice">{topPrediction.title}</p>
                                <div className="mt-1.5 flex items-center gap-2">
                                    <RiskBadge level={topPrediction.risk_level} />
                                    <span className="text-[10px] text-mist">keyakinan {topPrediction.confidence}%</span>
                                </div>
                            </div>
                            <span className="data text-2xl font-semibold text-ice">{topPrediction.risk_score}</span>
                            <ArrowUpRight className="h-4 w-4 text-ember" />
                        </Link>
                    ) : (
                        <div className="rounded-lg border border-line bg-white/[0.02] px-4 py-3">
                            <p className="eyebrow">Prediksi aktif</p>
                            <p className="mt-1 text-xs text-mist">Belum ada prediksi untuk gunung ini.</p>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Metric icon={Users} label="Penduduk dalam KRB" value={compactNumber(volcano.population_at_risk)} />
                    <Metric icon={Home} label="Kapasitas pengungsian" value={compactNumber(totalCapacity)} />
                    <Metric icon={ShieldAlert} label="Cakupan kapasitas" value={`${coverage}%`} />
                    <Metric icon={RouteIcon} label="Jalur evakuasi" value={`${routes.length} koridor`} />
                </div>

                <div className="grid gap-4 xl:grid-cols-3">
                    <div className="space-y-4 xl:col-span-2">
                        <SectionCard title="Peta evakuasi" eyebrow="Jalur, shelter, dan radius KRB" bodyClassName="p-2">
                            <MapCanvas data={map} height={440} focus={[volcano.latitude, volcano.longitude]} zoom={9} />
                        </SectionCard>

                        <SectionCard title="Jalur evakuasi" eyebrow="Koridor resmi menuju pengungsian">
                            {routes.length === 0 ? (
                                <Empty>Belum ada jalur evakuasi terdata.</Empty>
                            ) : (
                                <div className="space-y-3">
                                    {routes.map((route) => (
                                        <div
                                            key={route.id}
                                            className="rounded-lg border border-line/70 bg-white/[0.02] p-3"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-[11px] font-semibold text-ice">{route.name}</p>
                                                    <p className="mt-0.5 text-[10px] text-mist">
                                                        {route.from_area} → {route.to_shelter?.name ?? 'titik kumpul'}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-2 text-[9px] text-mist">
                                                    <span className="rounded border border-line px-1.5 py-0.5">
                                                        {route.difficulty}
                                                    </span>
                                                    <span className="rounded border border-line px-1.5 py-0.5">
                                                        {route.status}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="mt-2 flex flex-wrap items-center gap-4 text-[10px] text-mist">
                                                <span className="flex items-center gap-1">
                                                    <RouteIcon className="h-3 w-3" /> {route.distance_km} km
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <CalendarClock className="h-3 w-3" /> ±{route.estimated_minutes}{' '}
                                                    menit
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3 w-3" /> {route.corridor}
                                                </span>
                                            </div>
                                            {route.steps.length > 0 && (
                                                <ol className="mt-2 list-decimal space-y-1 pl-4 text-[10px] leading-relaxed text-mist/80">
                                                    {route.steps.map((step, index) => (
                                                        <li key={index}>{step}</li>
                                                    ))}
                                                </ol>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </SectionCard>

                        <SectionCard title="Riwayat kejadian" eyebrow="Letusan & dampak tercatat" bodyClassName="p-0">
                            {disasters.length === 0 ? (
                                <div className="p-4">
                                    <Empty>Belum ada riwayat kejadian untuk gunung ini.</Empty>
                                </div>
                            ) : (
                                <div className="divide-y divide-line/50">
                                    {disasters.map((disaster) => (
                                        <div
                                            key={disaster.id}
                                            className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div>
                                                <p className="text-[11px] font-medium text-ice">{disaster.title}</p>
                                                <p className="mt-0.5 text-[10px] text-mist">
                                                    {formatDateTime(disaster.started_at)} ·{' '}
                                                    {disaster.disaster_type?.name}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <p className="data text-[11px] text-ice">
                                                        {formatNumber(disaster.affected_population)}
                                                    </p>
                                                    <p className="text-[9px] text-mist">terdampak</p>
                                                </div>
                                                <RiskBadge level={disaster.status} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </SectionCard>
                    </div>

                    <div className="space-y-4">
                        <SectionCard title="Titik pengungsian" eyebrow="Kapasitas & keterisian">
                            {shelters.length === 0 && <Empty>Belum ada shelter terdata.</Empty>}
                            <div className="space-y-3">
                                {shelters.map((shelter) => {
                                    const used = shelter.capacity
                                        ? Math.min(100, Math.round((shelter.occupancy / shelter.capacity) * 100))
                                        : 0;

                                    return (
                                        <div
                                            key={shelter.id}
                                            className="rounded-lg border border-line/70 bg-white/[0.02] p-3"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-[11px] font-medium text-ice">{shelter.name}</p>
                                                    <p className="mt-0.5 text-[10px] text-mist">{shelter.address}</p>
                                                </div>
                                                <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-mist">
                                                    {shelter.shelter_type}
                                                </span>
                                            </div>
                                            <div className="mt-2 flex items-center justify-between text-[10px] text-mist">
                                                <span>
                                                    {formatNumber(shelter.occupancy)} / {formatNumber(shelter.capacity)}{' '}
                                                    orang
                                                </span>
                                                <span className="data">{used}%</span>
                                            </div>
                                            <div className="mt-1.5">
                                                <Progress value={used} tone={used > 80 ? 'bg-alert' : 'bg-signal'} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                            {shelters.length > 0 && (
                                <p className="mt-3 border-t border-line/60 pt-2 text-[10px] text-mist">
                                    Total terisi {formatNumber(totalOccupancy)} dari {formatNumber(totalCapacity)}{' '}
                                    kapasitas.
                                </p>
                            )}
                        </SectionCard>

                        <SectionCard title="Program mitigasi" eyebrow={`Wilayah ${volcano.province?.name ?? ''}`}>
                            {mitigations.length === 0 && <Empty>Belum ada program terdata.</Empty>}
                            {mitigations.map((mitigation) => (
                                <div key={mitigation.id} className="border-b border-line/50 py-2 last:border-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-[11px] font-medium text-ice">{mitigation.title}</p>
                                        <span className="data shrink-0 text-[10px] text-mist">
                                            {mitigation.progress}%
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[10px] text-mist">
                                        {mitigation.pillar} · {mitigation.agency}
                                    </p>
                                </div>
                            ))}
                        </SectionCard>

                        <SectionCard title="Prediksi terkait" eyebrow="Analisis risiko gunung ini">
                            {predictions.length === 0 && <Empty>Belum ada prediksi.</Empty>}
                            {predictions.map((prediction) => (
                                <Link
                                    key={prediction.id}
                                    href={`/prediksi/${prediction.id}`}
                                    className="flex items-center justify-between gap-2 border-b border-line/50 py-2 last:border-0 hover:text-ice"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-[11px] font-medium text-ice">{prediction.title}</p>
                                        <p className="text-[10px] text-mist">keyakinan {prediction.confidence}%</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="data text-xs text-ice">{prediction.risk_score}</span>
                                        <RiskBadge level={prediction.risk_level} />
                                    </div>
                                </Link>
                            ))}
                        </SectionCard>

                        <a
                            href={volcano.monitoring_url || 'https://www.bmkg.go.id/'}
                            target="_blank"
                            rel="noreferrer"
                            className="panel flex items-center justify-between gap-3 p-4 hover:border-signal/40"
                        >
                            <div>
                                <p className="eyebrow">Sumber resmi</p>
                                <p className="mt-0.5 text-[11px] text-ice">Monitoring PVMBG / BMKG</p>
                            </div>
                            <ExternalLink className="h-4 w-4 text-signal" />
                        </a>

                        <div className="rounded-lg border border-alert/20 bg-alert/[0.05] p-4">
                            <div className="flex items-center gap-2 text-[11px] font-semibold text-ice">
                                <TriangleAlert className="h-4 w-4 text-alert" />
                                Zona bahaya
                            </div>
                            <p className="mt-1.5 text-[10px] leading-relaxed text-mist">
                                Radius KRB {volcano.krb_radius_km} km dari puncak. Penduduk dalam radius ini wajib
                                mengikuti arahan evakuasi dan tidak mendekati aliran lahar.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AppShell>
    );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
    return (
        <div className="panel flex items-center gap-3 px-3 py-2.5">
            <Icon className="h-4 w-4 text-mist" />
            <div>
                <p className="data text-base leading-none font-semibold text-ice">{value}</p>
                <p className="mt-1 text-[10px] text-mist">{label}</p>
            </div>
        </div>
    );
}
