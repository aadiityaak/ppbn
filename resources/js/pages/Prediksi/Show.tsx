import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    Cpu,
    ExternalLink,
    ListChecks,
    MapPinned,
    Route as RouteIcon,
    ShieldAlert,
    Wallet,
} from 'lucide-react';

import AppShell from '../../components/AppShell';
import MapCanvas from '../../components/MapCanvas';
import { Empty, Progress, RiskBadge, ScoreRing, SectionCard } from '../../components/ui';
import { compactNumber, formatDateTime, formatNumber, formatRupiah } from '../../lib/format';
import type { EvacuationRoute, MapData, Mitigation, Prediction } from '../../types';

interface Props {
    prediction: Prediction;
    map: MapData;
    routes: EvacuationRoute[];
    mitigations: Mitigation[];
    related: Prediction[];
}

export default function PrediksiShow({ prediction, map, routes, mitigations, related }: Props) {
    const solution = prediction.solution;
    const mitigationLinks = prediction.volcano?.monitoring_url
        ? prediction.volcano.monitoring_url
        : 'https://www.bmkg.go.id/gempabumi/';

    return (
        <AppShell
            title={prediction.title}
            eyebrow={`Prediksi risiko · ${prediction.disaster_type?.name ?? prediction.hazard}`}
            subtitle={`${prediction.province?.name ?? 'Nasional'} · dianalisis ${formatDateTime(prediction.analyzed_at)} · model ${prediction.model_version}`}
            actions={
                <Link
                    href="/prediksi"
                    className="flex items-center gap-1.5 rounded-md border border-line bg-panel/70 px-2.5 py-1.5 text-[11px] text-mist hover:text-ice"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Daftar prediksi
                </Link>
            }
        >
            <div className="space-y-4">
                <div className="panel overflow-hidden">
                    <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <RiskBadge level={prediction.risk_level} />
                                <span className="rounded border border-line bg-white/[0.02] px-2 py-0.5 text-[10px] text-mist">
                                    {prediction.hazard}
                                </span>
                                <span className="rounded border border-line bg-white/[0.02] px-2 py-0.5 text-[10px] text-mist">
                                    jendela {prediction.window_hours} jam
                                </span>
                                {prediction.volcano_id && (
                                    <Link
                                        href={`/gunung/${prediction.volcano_id}`}
                                        className="flex items-center gap-1 rounded border border-ember/30 bg-ember/10 px-2 py-0.5 text-[10px] text-ember hover:underline"
                                    >
                                        Profil gunung <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                )}
                            </div>

                            <h2 className="mt-3 max-w-3xl text-2xl leading-tight font-semibold tracking-tight text-ice">
                                {prediction.title}
                            </h2>
                            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-mist">{prediction.narrative}</p>

                            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-mist">
                                <span className="flex items-center gap-1.5">
                                    <Cpu className="h-3.5 w-3.5" /> {prediction.model_version}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5" /> berlaku s.d.{' '}
                                    {formatDateTime(prediction.expires_at)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <ShieldAlert className="h-3.5 w-3.5" /> keyakinan {prediction.confidence}%
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-5">
                            <ScoreRing score={prediction.risk_score} level={prediction.risk_level} />
                            <div className="space-y-2">
                                <div>
                                    <p className="eyebrow">Estimasi terpapar</p>
                                    <p className="data text-xl font-semibold text-ice">
                                        {compactNumber(solution?.estimated_population ?? 0)}
                                        <span className="ml-1 text-[10px] font-normal text-mist">jiwa</span>
                                    </p>
                                </div>
                                <div>
                                    <p className="eyebrow">Estimasi kebutuhan</p>
                                    <p className="data text-sm font-semibold text-ice">
                                        {formatRupiah(solution?.estimated_cost_idr ?? 0)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid border-t border-line/60 sm:grid-cols-3">
                        <div className="border-line/60 px-5 py-3 sm:border-r">
                            <p className="eyebrow">Provinsi</p>
                            <p className="mt-0.5 text-xs text-ice">{prediction.province?.name ?? '—'}</p>
                        </div>
                        <div className="border-line/60 px-5 py-3 sm:border-r">
                            <p className="eyebrow">Prioritas</p>
                            <p className="mt-0.5 text-xs text-ice capitalize">{solution?.priority ?? '—'}</p>
                        </div>
                        <div className="px-5 py-3">
                            <p className="eyebrow">Penyedia rencana</p>
                            <p className="mt-0.5 text-xs text-ice">{solution?.provider ?? 'rule-engine-v1.2'}</p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-3">
                    <div className="space-y-4 xl:col-span-2">
                        <SectionCard title="Faktor risiko" eyebrow="Bobot & bukti per komponen">
                            <div className="space-y-4">
                                {prediction.factors.map((factor) => (
                                    <div key={factor.label}>
                                        <div className="flex items-baseline justify-between gap-3">
                                            <p className="text-[11px] font-medium text-ice">{factor.label}</p>
                                            <p className="data text-[10px] text-mist">
                                                {factor.value} · {factor.points}/{factor.max_points}
                                            </p>
                                        </div>
                                        <div className="mt-1.5">
                                            <Progress
                                                value={(factor.points / Math.max(1, factor.max_points)) * 100}
                                                tone={
                                                    factor.points / Math.max(1, factor.max_points) > 0.66
                                                        ? 'bg-ember'
                                                        : factor.points / Math.max(1, factor.max_points) > 0.33
                                                          ? 'bg-amber-300'
                                                          : 'bg-signal'
                                                }
                                            />
                                        </div>
                                        <p className="mt-1 text-[10px] leading-relaxed text-mist/70">{factor.detail}</p>
                                    </div>
                                ))}
                            </div>
                        </SectionCard>

                        {solution && (
                            <SectionCard
                                title="Solusi & rencana penanggulangan"
                                eyebrow="Rekomendasi mesin risiko"
                                action={
                                    <span className="rounded border border-line px-2 py-0.5 text-[9px] text-mist">
                                        {solution.provider}
                                    </span>
                                }
                            >
                                <p className="text-xs leading-relaxed text-mist">{solution.summary}</p>

                                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                                    <div>
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ice uppercase">
                                            <ListChecks className="h-3.5 w-3.5 text-alert" />
                                            Tindakan segera
                                        </h3>
                                        <ul className="mt-2 space-y-2">
                                            {solution.immediate_actions.map((action, index) => (
                                                <li
                                                    key={index}
                                                    className="flex items-start gap-2 text-[11px] leading-relaxed text-mist"
                                                >
                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-alert/80" />
                                                    {action}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ice uppercase">
                                            <Clock className="h-3.5 w-3.5 text-signal" />
                                            Tindakan jangka pendek
                                        </h3>
                                        <ul className="mt-2 space-y-2">
                                            {solution.short_term_actions.map((action, index) => (
                                                <li
                                                    key={index}
                                                    className="flex items-start gap-2 text-[11px] leading-relaxed text-mist"
                                                >
                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal/80" />
                                                    {action}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                                    <div>
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ice uppercase">
                                            <Wallet className="h-3.5 w-3.5 text-amber-300" />
                                            Kebutuhan logistik
                                        </h3>
                                        <div className="mt-2 overflow-hidden rounded-lg border border-line/70">
                                            <table className="w-full text-left text-[10px]">
                                                <thead className="bg-white/[0.02] text-mist">
                                                    <tr>
                                                        <th className="px-3 py-1.5 font-medium">Item</th>
                                                        <th className="px-3 py-1.5 text-right font-medium">Jumlah</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-line/50">
                                                    {solution.resource_needs.map((need) => (
                                                        <tr key={need.item}>
                                                            <td className="px-3 py-1.5 text-mist">{need.item}</td>
                                                            <td className="data px-3 py-1.5 text-right text-ice">
                                                                {formatNumber(need.quantity)} {need.unit}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                    <div className="rounded-lg border border-ember/25 bg-ember/[0.06] p-3">
                                        <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ice uppercase">
                                            <MapPinned className="h-3.5 w-3.5 text-ember" />
                                            Arahan evakuasi
                                        </h3>
                                        <p className="mt-2 text-[11px] leading-relaxed text-mist">
                                            {solution.evacuation_advice}
                                        </p>
                                        <p className="mt-3 border-t border-ember/20 pt-2 text-[10px] text-mist/80">
                                            Estimasi biaya respons {formatRupiah(solution.estimated_cost_idr)} untuk{' '}
                                            {formatNumber(solution.estimated_population)} jiwa.
                                        </p>
                                    </div>
                                </div>
                            </SectionCard>
                        )}

                        <SectionCard
                            title="Peta fokus & jalur evakuasi"
                            eyebrow="Gunakan peta untuk verifikasi lapangan"
                            bodyClassName="p-2"
                        >
                            <MapCanvas
                                data={map}
                                height={420}
                                focus={
                                    prediction.volcano
                                        ? [prediction.volcano.latitude, prediction.volcano.longitude]
                                        : prediction.province
                                          ? [prediction.province.latitude, prediction.province.longitude]
                                          : undefined
                                }
                                zoom={prediction.volcano ? 9 : 6}
                            />
                        </SectionCard>
                    </div>

                    <div className="space-y-4">
                        <SectionCard title="Jalur evakuasi" eyebrow="Koridor menuju pengungsian">
                            {routes.length === 0 ? (
                                <Empty>Belum ada jalur evakuasi terdata untuk lokasi ini.</Empty>
                            ) : (
                                <div className="space-y-3">
                                    {routes.map((route) => (
                                        <div
                                            key={route.id}
                                            className="rounded-lg border border-line/70 bg-white/[0.02] p-3"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <p className="text-[11px] font-medium text-ice">{route.name}</p>
                                                    <p className="mt-0.5 text-[10px] text-mist">
                                                        {route.from_area} → {route.to_shelter?.name ?? 'titik kumpul'}
                                                    </p>
                                                </div>
                                                <span className="rounded border border-line px-1.5 py-0.5 text-[9px] text-mist">
                                                    {route.difficulty}
                                                </span>
                                            </div>
                                            <div className="mt-2 flex items-center gap-3 text-[10px] text-mist">
                                                <span className="flex items-center gap-1">
                                                    <RouteIcon className="h-3 w-3" /> {route.distance_km} km
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <Clock className="h-3 w-3" /> ±{route.estimated_minutes} menit
                                                </span>
                                                {route.to_shelter && (
                                                    <span className="ml-auto text-[9px] text-signal">
                                                        kapasitas {formatNumber(route.to_shelter.capacity)}
                                                    </span>
                                                )}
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

                        <SectionCard
                            title="Mitigasi terkait"
                            eyebrow="Program struktural & non-struktural"
                            action={
                                <Link href="/mitigasi" className="text-[10px] text-mist hover:text-ice">
                                    Semua →
                                </Link>
                            }
                            bodyClassName="divide-y divide-line/50"
                        >
                            {mitigations.length === 0 && (
                                <p className="p-4 text-[10px] text-mist">Belum ada program terdata.</p>
                            )}
                            {mitigations.map((mitigation) => (
                                <div key={mitigation.id} className="px-4 py-2.5">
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

                        <SectionCard
                            title="Prediksi sejenis"
                            eyebrow="Konteks nasional"
                            bodyClassName="divide-y divide-line/50"
                            action={
                                <Link
                                    href={`/prediksi?hazard=${prediction.hazard}`}
                                    className="text-[10px] text-mist hover:text-ice"
                                >
                                    Filter →
                                </Link>
                            }
                        >
                            {related.length === 0 && (
                                <p className="p-4 text-[10px] text-mist">Tidak ada prediksi sejenis.</p>
                            )}
                            {related.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/prediksi/${item.id}`}
                                    className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-white/[0.02]"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-[11px] font-medium text-ice">{item.title}</p>
                                        <p className="text-[10px] text-mist">{item.province?.name}</p>
                                    </div>
                                    <span className="data text-xs text-ice">{item.risk_score}</span>
                                </Link>
                            ))}
                        </SectionCard>

                        <a
                            href={mitigationLinks}
                            target="_blank"
                            rel="noreferrer"
                            className="panel flex items-center justify-between gap-3 p-4 transition-colors hover:border-signal/40"
                        >
                            <div>
                                <p className="eyebrow">Sumber resmi</p>
                                <p className="mt-0.5 text-[11px] text-ice">Monitoring BMKG / PVMBG</p>
                            </div>
                            <ExternalLink className="h-4 w-4 text-signal" />
                        </a>
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
