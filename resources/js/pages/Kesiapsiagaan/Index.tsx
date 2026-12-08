import { Activity, ClipboardCheck, Layers, ShieldCheck } from 'lucide-react';

import AppShell from '../../components/AppShell';
import { Progress, SectionCard, StatCard } from '../../components/ui';
import { clusterLabel, cycleLabel, formatNumber } from '../../lib/format';
import type { ReadinessGroup } from '../../types';

interface Props {
    groups: ReadinessGroup[];
    overall: number;
}

export default function KesiapsiagaanIndex({ groups, overall }: Props) {
    const totalItems = groups.reduce((sum, group) => sum + group.items.length, 0);
    const achieved = groups.reduce(
        (sum, group) =>
            sum +
            group.items.filter((item) => item.target_value > 0 && item.achieved_value / item.target_value >= 0.8)
                .length,
        0,
    );

    return (
        <AppShell
            title="Kesiapsiagaan"
            eyebrow="Kesiapan penanggulangan bencana"
            subtitle="Delapan klaster kesiapsiagaan pada siklus pra, saat, dan pasca bencana — logistik, pengungsian, SAR, kesehatan, pendidikan, sarpras, ekonomi, dan pemulihan dini."
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        label="Skor kesiapsiagaan"
                        value={`${overall}%`}
                        icon={ShieldCheck}
                        tone="signal"
                        footnote="rata-rata tiga siklus"
                    />
                    <StatCard
                        label="Indikator terpantau"
                        value={String(totalItems)}
                        icon={Layers}
                        footnote="target vs capaian"
                    />
                    <StatCard
                        label="Target tercapai"
                        value={String(achieved)}
                        icon={ClipboardCheck}
                        tone="safe"
                        footnote="capaian ≥ 80%"
                    />
                    <StatCard
                        label="Klaster aktif"
                        value={String(new Set(groups.flatMap((group) => group.items.map((item) => item.cluster))).size)}
                        icon={Activity}
                        tone="ember"
                        footnote="lintas siklus"
                    />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                    {groups.map((group) => (
                        <div key={group.cycle} className="panel p-4">
                            <div className="flex items-center justify-between">
                                <p className="eyebrow">{cycleLabel[group.cycle]}</p>
                                <span className="data text-xs font-semibold text-ice">{group.progress}%</span>
                            </div>
                            <div className="mt-3">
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
                            </div>
                            <p className="mt-2 text-[10px] text-mist">{group.items.length} indikator klaster</p>
                        </div>
                    ))}
                </div>

                {groups.map((group) => (
                    <SectionCard
                        key={group.cycle}
                        title={cycleLabel[group.cycle]}
                        eyebrow={`${group.items.length} indikator · progres ${group.progress}%`}
                        bodyClassName="p-4"
                    >
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                            {group.items.map((item) => {
                                const ratio = item.target_value
                                    ? Math.min(100, Math.round((item.achieved_value / item.target_value) * 100))
                                    : 0;
                                const tone = ratio >= 80 ? 'safe' : ratio >= 50 ? 'ember' : 'alert';

                                return (
                                    <div key={item.id} className="rounded-lg border border-line/70 bg-white/[0.02] p-3">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <p className="eyebrow text-[9px]">
                                                    {clusterLabel[item.cluster] ?? item.cluster}
                                                </p>
                                                <p className="mt-1 text-[11px] leading-snug font-medium text-ice">
                                                    {item.title}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase ${
                                                    tone === 'safe'
                                                        ? 'border-safe/40 bg-safe/10 text-safe'
                                                        : tone === 'ember'
                                                          ? 'border-ember/40 bg-ember/10 text-ember'
                                                          : 'border-alert/40 bg-alert/10 text-alert'
                                                }`}
                                            >
                                                {item.status || `${ratio}%`}
                                            </span>
                                        </div>

                                        <p className="mt-1.5 text-[10px] leading-relaxed text-mist">
                                            {item.description}
                                        </p>

                                        <div className="mt-3 flex items-center justify-between text-[10px] text-mist">
                                            <span className="truncate">{item.indicator}</span>
                                            <span className="data ml-2 shrink-0 text-ice">
                                                {formatNumber(item.achieved_value)} / {formatNumber(item.target_value)}{' '}
                                                {item.unit}
                                            </span>
                                        </div>
                                        <div className="mt-1.5">
                                            <Progress
                                                value={ratio}
                                                tone={
                                                    tone === 'safe'
                                                        ? 'bg-safe'
                                                        : tone === 'ember'
                                                          ? 'bg-ember'
                                                          : 'bg-alert'
                                                }
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </SectionCard>
                ))}

                <div className="panel flex items-start gap-3 p-4">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-safe" />
                    <p className="text-[10px] leading-relaxed text-mist">
                        Kesiapsiagaan diukur dari rasio capaian terhadap target pada setiap klaster. Nilai di atas 80%
                        dianggap siap operasi; di bawah 50% memerlukan percepatan pemenuhan sumber daya sebelum musim
                        rawan bencana.
                    </p>
                </div>
            </div>
        </AppShell>
    );
}
