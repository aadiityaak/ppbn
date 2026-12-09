import { Link } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    ClipboardCheck,
    FileText,
    Home,
    MapPin,
    Mountain,
    Radio,
    TriangleAlert,
    Users,
} from 'lucide-react';

import AppShell from '../components/AppShell';
import MapCanvas from '../components/MapCanvas';
import { Progress, RiskBadge, SectionCard, StatCard } from '../components/ui';
import { useAuth } from '../lib/auth';
import { clusterLabel, compactNumber, cycleLabel, formatNumber, riskDot, timeAgo } from '../lib/format';
import type {
    BMKGEvent,
    CitizenReport,
    Disaster,
    MapData,
    Prediction,
    Province,
    ReadinessGroup,
    Summary,
    Volcano,
} from '../types';

interface Props {
    summary: Summary;
    readiness: ReadinessGroup[];
    predictions: Prediction[];
    disasters: Disaster[];
    volcanoes: Volcano[];
    quakes: BMKGEvent[];
    reports: CitizenReport[];
    provinces: Province[];
    map: MapData;
}

export default function Dashboard({
    summary,
    readiness,
    predictions,
    disasters,
    volcanoes,
    quakes,
    reports,
    provinces,
    map,
}: Props) {
    const topPrediction = predictions[0];
    const auth = useAuth();
    const now = new Date();
    const dateLabel = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const shelterUse = summary.shelter_capacity
        ? Math.round((summary.shelter_occupancy / summary.shelter_capacity) * 100)
        : 0;

    return (
        <AppShell
            title="Ringkasan Nasional"
            eyebrow="Situasi penanggulangan bencana"
            subtitle={`${dateLabel} · data BMKG ${quakes.length ? timeAgo(quakes[0].occurred_at) : 'menunggu sinkronisasi'} · ${summary.reports_24h} laporan warga dalam 24 jam`}
            actions={
                auth.can.operate ? (
                    <Link
                        href="/prediksi"
                        className="hidden items-center gap-1.5 rounded-md border border-signal/40 bg-signal/10 px-3 py-1.5 text-xs font-medium text-ice transition-colors hover:bg-signal/20 sm:flex"
                    >
                        <Activity className="h-3.5 w-3.5 text-signal" />
                        Jalankan analisis
                    </Link>
                ) : undefined
            }
        >
            <div className="space-y-5">
                {summary.high_risk > 0 && (
                    <div className="flex flex-col gap-2 rounded-xl border border-alert/30 bg-[linear-gradient(90deg,rgba(255,93,115,0.12),rgba(255,93,115,0.02))] px-4 py-3 shadow-[0_20px_60px_-46px_rgba(255,93,115,0.9)] sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-2.5">
                            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-alert" />
                            <p className="text-xs leading-relaxed text-ice">
                                <span className="font-semibold text-alert">
                                    {summary.high_risk} prediksi berisiko tinggi
                                </span>{' '}
                                memerlukan kesiapan evakuasi. Skor tertinggi nasional{' '}
                                <span className="data font-semibold">{summary.top_risk_score}/100</span>
                                {topPrediction ? ` pada ${topPrediction.title}.` : '.'}
                            </p>
                        </div>
                        <Link
                            href="/prediksi"
                            className="text-[11px] font-semibold whitespace-nowrap text-alert hover:underline"
                        >
                            Lihat prioritas →
                        </Link>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <StatCard
                        label="Warga terdampak"
                        value={formatNumber(summary.affected_population)}
                        icon={Users}
                        tone="ember"
                        footnote="Akumulasi kejadian aktif"
                    />
                    <StatCard
                        label="Pengungsi"
                        value={formatNumber(summary.displaced_population)}
                        icon={Home}
                        tone="signal"
                        footnote={`${formatNumber(summary.shelters)} titik pengungsian`}
                    />
                    <StatCard
                        label="Gunung api siaga"
                        value={String(summary.volcanoes_siaga)}
                        unit="gunung"
                        icon={Mountain}
                        tone="alert"
                        footnote="Status Siaga & Awas"
                    />
                    <StatCard
                        label="Prediksi risiko tinggi"
                        value={String(summary.high_risk)}
                        icon={Activity}
                        tone="alert"
                        footnote={`Dari ${summary.predictions} prediksi aktif`}
                    />
                    <StatCard
                        label="Laporan warga 24 jam"
                        value={String(summary.reports_24h)}
                        icon={Radio}
                        tone="signal"
                        footnote="PetaBencana.id"
                    />
                    <StatCard
                        label="Kesiapsiagaan nasional"
                        value={`${summary.readiness_pct}`}
                        unit="%"
                        icon={ClipboardCheck}
                        tone={summary.readiness_pct >= 70 ? 'safe' : 'ember'}
                        footnote="Rata-rata indikator pra bencana"
                    />
                </div>

                <SectionCard
                    title="Peta risiko nasional"
                    eyebrow="Choropleth indeks risiko · sebaran gunung api & kejadian"
                    action={
                        <Link
                            href="/peta"
                            className="flex items-center gap-1 text-[11px] font-medium text-signal hover:underline"
                        >
                            Peta lengkap <ArrowUpRight className="h-3 w-3" />
                        </Link>
                    }
                    bodyClassName="p-2"
                >
                    <MapCanvas data={map} height={480} minimal />
                </SectionCard>

                <div className="grid items-start gap-4 xl:grid-cols-3">
                    <SectionCard
                        className="xl:col-span-2"
                        title="Prioritas prediksi nasional"
                        eyebrow="Analisis risiko & solusi"
                        action={
                            <Link
                                href="/prediksi"
                                className="flex items-center gap-1 text-[11px] font-medium text-signal hover:underline"
                            >
                                Semua prediksi <ArrowRight className="h-3 w-3" />
                            </Link>
                        }
                        bodyClassName="divide-y divide-line/50"
                    >
                        {predictions.length === 0 && (
                            <p className="p-4 text-xs text-mist">
                                Belum ada prediksi. Jalankan analisis terlebih dahulu.
                            </p>
                        )}
                        {predictions.map((prediction, index) => (
                            <PredictionRow key={prediction.id} prediction={prediction} rank={index + 1} />
                        ))}
                    </SectionCard>

                    <div className="space-y-4">
                        <SectionCard
                            title="Gempa terkini"
                            eyebrow="BMKG · real-time"
                            action={
                                <Link href="/bmkg" className="text-[11px] text-mist hover:text-ice">
                                    Semua →
                                </Link>
                            }
                            bodyClassName="divide-y divide-line/50"
                        >
                            {quakes.length === 0 && <p className="p-4 text-xs text-mist">Menunggu data BMKG.</p>}
                            {quakes.slice(0, 4).map((quake) => (
                                <div key={quake.id} className="flex items-start gap-3 px-4 py-2.5">
                                    <span className="data flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-ember/25 bg-ember/[0.08] text-xs font-semibold text-ember">
                                        {quake.magnitude.toFixed(1)}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="truncate text-[11px] font-medium text-ice">{quake.region}</p>
                                        <p className="text-[10px] text-mist">
                                            {quake.depth_km} km · {timeAgo(quake.occurred_at)}
                                        </p>
                                    </div>
                                    {quake.tsunami_potential && quake.tsunami_potential !== '-' && (
                                        <span className="ml-auto shrink-0 rounded border border-signal/30 bg-signal/10 px-1.5 py-0.5 text-[9px] text-signal">
                                            Tsunami
                                        </span>
                                    )}
                                </div>
                            ))}
                        </SectionCard>

                        <SectionCard
                            title="Laporan warga"
                            eyebrow="Urun daya terbaru"
                            action={
                                <Link href="/laporan" className="text-[11px] text-mist hover:text-ice">
                                    Semua →
                                </Link>
                            }
                            bodyClassName="divide-y divide-line/50"
                        >
                            {reports.length === 0 && <p className="p-4 text-xs text-mist">Belum ada laporan.</p>}
                            {reports.slice(0, 4).map((report) => (
                                <div key={report.id} className="px-4 py-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded border border-line bg-white/[0.03] px-1.5 py-0.5 text-[9px] font-medium tracking-wide text-mist uppercase">
                                            {report.report_type}
                                        </span>
                                        <span className="text-[9px] text-mist/70">{timeAgo(report.reported_at)}</span>
                                    </div>
                                    <p className="mt-1 line-clamp-1 text-[11px] font-medium text-ice">{report.title}</p>
                                </div>
                            ))}
                        </SectionCard>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-3">
                    <SectionCard
                        className="xl:col-span-2"
                        title="Bencana dalam penanganan"
                        eyebrow="Status waspada hingga tanggap darurat"
                        action={
                            <Link href="/bencana" className="text-[11px] text-mist hover:text-ice">
                                Data bencana →
                            </Link>
                        }
                        bodyClassName="divide-y divide-line/50"
                    >
                        {disasters.length === 0 && <p className="p-4 text-xs text-mist">Tidak ada kejadian aktif.</p>}
                        {disasters.map((disaster) => (
                            <div
                                key={disaster.id}
                                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center"
                            >
                                <span
                                    className="mt-1 h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: disaster.disaster_type?.color ?? '#8da2bb' }}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-medium text-ice">{disaster.title}</p>
                                    <p className="mt-0.5 flex items-center gap-1 text-[10px] text-mist">
                                        <MapPin className="h-3 w-3" />
                                        {disaster.province?.name} · {disaster.disaster_type?.name} · {disaster.cycle}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <p className="data text-xs font-semibold text-ice">
                                            {formatNumber(disaster.affected_population)}
                                        </p>
                                        <p className="text-[9px] text-mist">jiwa terdampak</p>
                                    </div>
                                    <RiskBadge level={disaster.status} />
                                </div>
                            </div>
                        ))}
                    </SectionCard>

                    <SectionCard
                        title="Kesiapsiagaan siklus"
                        eyebrow="Target vs capaian nasional"
                        action={
                            <Link href="/kesiapsiagaan" className="text-[11px] text-mist hover:text-ice">
                                Detail →
                            </Link>
                        }
                    >
                        <div className="space-y-4">
                            {readiness.map((group) => (
                                <div key={group.cycle}>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <span className="text-[11px] font-medium text-ice">
                                            {cycleLabel[group.cycle]}
                                        </span>
                                        <span className="data text-[11px] text-mist">{group.progress}%</span>
                                    </div>
                                    <Progress
                                        value={group.progress}
                                        tone={
                                            group.progress >= 70
                                                ? 'bg-safe'
                                                : group.progress >= 50
                                                  ? 'bg-ember'
                                                  : 'bg-alert'
                                        }
                                    />
                                    <p className="mt-1 text-[9px] text-mist/70">
                                        {group.items.length} indikator terpantau
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 rounded-lg border border-line/70 bg-white/[0.02] p-3">
                            <div className="flex items-center justify-between text-[10px] text-mist">
                                <span>Kapasitas pengungsian</span>
                                <span className="data">
                                    {formatNumber(summary.shelter_occupancy)} / {formatNumber(summary.shelter_capacity)}
                                </span>
                            </div>
                            <div className="mt-2">
                                <Progress value={shelterUse} tone={shelterUse > 80 ? 'bg-alert' : 'bg-signal'} />
                            </div>
                            <p className="mt-1.5 text-[9px] text-mist/70">
                                {shelterUse}% terisi di seluruh titik pengungsian
                            </p>
                        </div>
                    </SectionCard>
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                    <SectionCard
                        title="Gunung api prioritas"
                        eyebrow="Status PVMBG"
                        action={
                            <Link href="/gunung" className="text-[11px] text-mist hover:text-ice">
                                Semua gunung →
                            </Link>
                        }
                        bodyClassName="divide-y divide-line/50"
                    >
                        {volcanoes.map((volcano) => (
                            <Link
                                key={volcano.id}
                                href={`/gunung/${volcano.id}`}
                                className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02]"
                            >
                                <Mountain
                                    className={`h-4 w-4 shrink-0 ${volcano.status_level >= 4 ? 'text-alert' : 'text-ember'}`}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-medium text-ice">{volcano.name}</p>
                                    <p className="text-[10px] text-mist">
                                        {volcano.province?.name} · KRB {volcano.krb_radius_km} km
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="data text-[11px] font-semibold text-ice">
                                        {compactNumber(volcano.population_at_risk)}
                                    </p>
                                    <p className="text-[9px] text-mist">jiwa terpapar</p>
                                </div>
                                <span
                                    className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase ${
                                        volcano.status_level >= 4
                                            ? 'border-alert/40 bg-alert/10 text-alert'
                                            : volcano.status_level === 3
                                              ? 'border-ember/40 bg-ember/10 text-ember'
                                              : 'border-amber-300/30 bg-amber-300/10 text-amber-300'
                                    }`}
                                >
                                    {volcano.status_label}
                                </span>
                            </Link>
                        ))}
                    </SectionCard>

                    <SectionCard
                        title="Indeks risiko provinsi"
                        eyebrow="Skor komposit InaRISK"
                        action={
                            <Link href="/dampak" className="text-[11px] text-mist hover:text-ice">
                                Dampak warga →
                            </Link>
                        }
                        bodyClassName="divide-y divide-line/50"
                    >
                        {provinces.map((province) => (
                            <div key={province.id} className="flex items-center gap-3 px-4 py-2.5">
                                <span className="w-5 text-right text-[10px] text-mist/60">
                                    {provinces.indexOf(province) + 1}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-[11px] font-medium text-ice">{province.name}</p>
                                        <span className="data text-[10px] text-mist">{province.risk_index}/100</span>
                                    </div>
                                    <div className="mt-1.5">
                                        <Progress
                                            value={province.risk_index}
                                            tone={
                                                province.risk_index >= 80
                                                    ? 'bg-alert'
                                                    : province.risk_index >= 70
                                                      ? 'bg-ember'
                                                      : 'bg-signal'
                                            }
                                        />
                                    </div>
                                </div>
                                <span className="data w-12 text-right text-[10px] text-mist">
                                    {compactNumber(province.population)}
                                </span>
                            </div>
                        ))}
                    </SectionCard>
                </div>

                <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-[11px] text-mist">
                        <FileText className="h-4 w-4 text-signal" />
                        Klaster penanggulangan: {Object.values(clusterLabel).slice(0, 4).join(' · ')} · dst.
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-mist/70">
                        <span className={`h-1.5 w-1.5 rounded-full ${riskDot.tinggi}`} />
                        Pembaruan otomatis tiap 15 menit melalui penjadwal Laravel
                    </div>
                </div>
            </div>
        </AppShell>
    );
}

function PredictionRow({ prediction, rank }: { prediction: Prediction; rank: number }) {
    return (
        <Link
            href={`/prediksi/${prediction.id}`}
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02]"
        >
            <span className="data w-5 text-right text-[10px] text-mist/60">{String(rank).padStart(2, '0')}</span>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-xs font-medium text-ice">{prediction.title}</p>
                    <RiskBadge level={prediction.risk_level} />
                </div>
                <p className="mt-0.5 text-[10px] text-mist">
                    {prediction.province?.name} · keyakinan {prediction.confidence}% · jendela {prediction.window_hours}{' '}
                    jam
                </p>
                <div className="mt-1.5 max-w-md">
                    <Progress
                        value={prediction.risk_score}
                        tone={
                            prediction.risk_level === 'ekstrem'
                                ? 'bg-alert'
                                : prediction.risk_level === 'tinggi'
                                  ? 'bg-ember'
                                  : prediction.risk_level === 'sedang'
                                    ? 'bg-amber-300'
                                    : 'bg-safe'
                        }
                    />
                </div>
            </div>
            <span className="data text-lg font-semibold text-ice">{prediction.risk_score}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-mist" />
        </Link>
    );
}
