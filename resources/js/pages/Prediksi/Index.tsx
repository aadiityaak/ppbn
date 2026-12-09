import { Link, router, useForm } from '@inertiajs/react';
import { ArrowUpRight, BrainCircuit, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

import AppShell from '../../components/AppShell';
import { Chip, Empty, Progress, RiskBadge, SectionCard } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { formatDateTime } from '../../lib/format';
import type { DisasterType, Prediction } from '../../types';

interface Props {
    predictions: Prediction[];
    types: DisasterType[];
    filters: { level: string; hazard: string };
    byLevel: Record<string, number>;
    total: number;
}

const levels = ['ekstrem', 'tinggi', 'sedang', 'rendah'];

export default function PrediksiIndex({ predictions, types, filters, byLevel, total }: Props) {
    const [level, setLevel] = useState(filters.level ?? '');
    const [hazard, setHazard] = useState(filters.hazard ?? '');
    const form = useForm({});
    const auth = useAuth();

    const apply = (nextLevel: string, nextHazard: string) => {
        const params: Record<string, string> = {};
        if (nextLevel) params.level = nextLevel;
        if (nextHazard) params.hazard = nextHazard;
        router.get('/prediksi', params, { preserveState: true, preserveScroll: true, replace: true });
    };

    const run = () => {
        form.post('/prediksi/jalankan', { preserveScroll: true });
    };

    return (
        <AppShell
            title="Prediksi & Solusi"
            eyebrow="Risk intelligence"
            subtitle={`${total} prediksi aktif dari mesin risiko nasional. Skor memadukan status gunung api, kegempaan BMKG, laporan warga, keterpaparan, dan kesiapsiagaan.`}
            actions={
                auth.can.operate ? (
                    <button
                        type="button"
                        onClick={run}
                        disabled={form.processing}
                        className="flex items-center gap-1.5 rounded-md border border-signal/40 bg-signal/10 px-3 py-1.5 text-xs font-medium text-ice transition-colors hover:bg-signal/20 disabled:opacity-50"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 text-signal ${form.processing ? 'animate-spin' : ''}`} />
                        {form.processing ? 'Menghitung…' : 'Hitung ulang'}
                    </button>
                ) : undefined
            }
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {levels.map((item) => (
                        <div key={item} className="panel px-4 py-3">
                            <p className="eyebrow">{item}</p>
                            <p className="data mt-1 text-2xl font-semibold text-ice">{byLevel[item] ?? 0}</p>
                            <p className="mt-0.5 text-[10px] text-mist">prediksi</p>
                        </div>
                    ))}
                </div>

                <div className="panel flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 flex items-center gap-1.5 text-[10px] text-mist">
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            Level
                        </span>
                        <Chip
                            active={level === ''}
                            onClick={() => {
                                setLevel('');
                                apply('', hazard);
                            }}
                        >
                            Semua
                        </Chip>
                        {levels.map((item) => (
                            <Chip
                                key={item}
                                active={level === item}
                                tone={item === 'ekstrem' || item === 'tinggi' ? 'ember' : 'default'}
                                onClick={() => {
                                    setLevel(item);
                                    apply(item, hazard);
                                }}
                            >
                                {item}
                            </Chip>
                        ))}
                    </div>

                    <label className="flex items-center gap-2 text-[10px] text-mist">
                        Jenis bencana
                        <select
                            value={hazard}
                            onChange={(event) => {
                                setHazard(event.target.value);
                                apply(level, event.target.value);
                            }}
                            className="rounded-md border border-line bg-abyss px-2 py-1.5 text-[11px] text-ice outline-none focus:border-ember/50"
                        >
                            <option value="">Semua jenis</option>
                            {types.map((type) => (
                                <option key={type.id} value={type.code}>
                                    {type.name}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                <SectionCard
                    title="Daftar prediksi"
                    eyebrow="Diurutkan berdasarkan skor risiko"
                    action={<span className="text-[10px] text-mist">{predictions.length} baris</span>}
                    bodyClassName="p-0"
                >
                    {predictions.length === 0 ? (
                        <div className="p-4">
                            <Empty>Tidak ada prediksi pada filter ini.</Empty>
                        </div>
                    ) : (
                        <div className="divide-y divide-line/50">
                            {predictions.map((prediction, index) => (
                                <Link
                                    key={prediction.id}
                                    href={`/prediksi/${prediction.id}`}
                                    className="grid gap-3 px-4 py-3 transition-colors hover:bg-white/[0.02] sm:grid-cols-[26px_minmax(0,1fr)_150px_90px_110px_20px] sm:items-center"
                                >
                                    <span className="hidden text-[10px] text-mist/60 sm:block">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span
                                                className="h-1.5 w-1.5 rounded-full"
                                                style={{
                                                    backgroundColor: prediction.disaster_type?.color ?? '#8da2bb',
                                                }}
                                            />
                                            <p className="truncate text-xs font-medium text-ice">{prediction.title}</p>
                                        </div>
                                        <p className="mt-0.5 text-[10px] text-mist">
                                            {prediction.province?.name} · keyakinan {prediction.confidence}% · jendela{' '}
                                            {prediction.window_hours} jam
                                        </p>
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between gap-2 sm:hidden">
                                            <span className="text-[10px] text-mist">Skor</span>
                                            <span className="data text-xs text-ice">{prediction.risk_score}</span>
                                        </div>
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
                                        <p className="mt-1 hidden text-[9px] text-mist sm:block">
                                            {prediction.model_version}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 sm:justify-end">
                                        <span className="data text-sm font-semibold text-ice">
                                            {prediction.risk_score}
                                        </span>
                                        <RiskBadge level={prediction.risk_level} />
                                    </div>

                                    <div className="hidden text-right text-[9px] text-mist sm:block">
                                        <p>{formatDateTime(prediction.analyzed_at)}</p>
                                        <p className="mt-0.5 text-mist/60">{prediction.solution?.priority ?? '—'}</p>
                                    </div>

                                    <ArrowUpRight className="hidden h-3.5 w-3.5 text-mist sm:block" />
                                </Link>
                            ))}
                        </div>
                    )}
                </SectionCard>

                <div className="panel flex items-start gap-3 p-4">
                    <BrainCircuit className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
                    <p className="text-[10px] leading-relaxed text-mist">
                        Mesin prediksi bersifat deterministik dan dapat diaudit. Setiap faktor menampilkan bobot serta
                        nilai mentahnya pada halaman detail. Integrasi LLM opsional hanya memperkaya narasi dan rencana
                        tindakan — tidak mengubah skor.
                    </p>
                </div>
            </div>
        </AppShell>
    );
}
