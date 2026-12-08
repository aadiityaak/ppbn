import { Building2, Layers, ShieldCheck, Wallet } from 'lucide-react';
import { useState } from 'react';

import AppShell from '../../components/AppShell';
import { Chip, Empty, Progress, SectionCard, StatCard } from '../../components/ui';
import { formatRupiah } from '../../lib/format';
import type { Mitigation } from '../../types';

interface Props {
    items: Mitigation[];
    byPillar: Record<string, number>;
    budget: number;
    progress: number;
}

export default function MitigasiIndex({ items, byPillar, budget, progress }: Props) {
    const [pillar, setPillar] = useState('');
    const visible = pillar ? items.filter((item) => item.pillar === pillar) : items;

    return (
        <AppShell
            title="Mitigasi Bencana"
            eyebrow="Pengurangan risiko"
            subtitle="Program struktural dan non-struktural lintas kementerian dan pemerintah daerah untuk menurunkan risiko sebelum bencana terjadi."
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                        label="Program aktif"
                        value={String(items.length)}
                        icon={Layers}
                        footnote="struktural & non-struktural"
                    />
                    <StatCard
                        label="Total anggaran"
                        value={formatRupiah(budget)}
                        icon={Wallet}
                        tone="ember"
                        footnote="akumulasi program"
                    />
                    <StatCard
                        label="Progres rata-rata"
                        value={`${progress}%`}
                        icon={ShieldCheck}
                        tone="signal"
                        footnote="seluruh program"
                    />
                    <StatCard
                        label="Mitigasi struktural"
                        value={String(byPillar.struktural ?? 0)}
                        icon={Building2}
                        footnote={`${byPillar.non_struktural ?? 0} program non-struktural`}
                    />
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                    <div className="panel p-4">
                        <p className="eyebrow">Mitigasi struktural</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-mist">
                            Rekayasa fisik: sabo dam, tanggul, normalisasi sungai, jalur evakuasi, dan bangunan tahan
                            gempa untuk mengurangi intensitas ancaman.
                        </p>
                        <p className="data mt-2 text-[10px] text-ember">{byPillar.struktural ?? 0} program</p>
                    </div>
                    <div className="panel p-4">
                        <p className="eyebrow">Mitigasi non-struktural</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-mist">
                            Penataan ruang, regulasi, edukasi, sistem peringatan dini, dan asuransi bencana untuk
                            mengurangi paparan serta meningkatkan kesiapsiagaan.
                        </p>
                        <p className="data mt-2 text-[10px] text-signal">{byPillar.non_struktural ?? 0} program</p>
                    </div>
                </div>

                <div className="panel flex flex-wrap items-center gap-1.5 p-3">
                    <span className="mr-1 text-[10px] text-mist">Filter pilar</span>
                    <Chip active={pillar === ''} onClick={() => setPillar('')}>
                        Semua program
                    </Chip>
                    <Chip active={pillar === 'struktural'} tone="ember" onClick={() => setPillar('struktural')}>
                        Struktural
                    </Chip>
                    <Chip active={pillar === 'non_struktural'} onClick={() => setPillar('non_struktural')}>
                        Non Struktural
                    </Chip>
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                    {visible.length === 0 && <Empty>Tidak ada program pada filter ini.</Empty>}
                    {visible.map((item) => (
                        <SectionCard
                            key={item.id}
                            title={item.title}
                            eyebrow={item.agency}
                            action={
                                <span
                                    className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase ${
                                        item.pillar === 'struktural'
                                            ? 'border-ember/40 bg-ember/10 text-ember'
                                            : 'border-signal/40 bg-signal/10 text-signal'
                                    }`}
                                >
                                    {item.pillar === 'struktural' ? 'Struktural' : 'Non Struktural'}
                                </span>
                            }
                            bodyClassName="p-4"
                        >
                            <p className="text-[11px] leading-relaxed text-mist">{item.description}</p>

                            <div className="mt-3 flex items-center justify-between text-[10px] text-mist">
                                <span>{item.province?.name ?? 'Nasional'}</span>
                                <span className="data">
                                    {item.start_year}–{item.end_year}
                                </span>
                            </div>

                            <div className="mt-3">
                                <div className="flex items-center justify-between text-[10px]">
                                    <span className="text-mist">Progres pelaksanaan</span>
                                    <span className="data text-ice">{item.progress}%</span>
                                </div>
                                <div className="mt-1.5">
                                    <Progress
                                        value={item.progress}
                                        tone={
                                            item.progress >= 70
                                                ? 'bg-safe'
                                                : item.progress >= 40
                                                  ? 'bg-ember'
                                                  : 'bg-alert'
                                        }
                                    />
                                </div>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line/60 pt-3">
                                <div>
                                    <p className="eyebrow text-[9px]">Anggaran</p>
                                    <p className="data mt-0.5 text-[11px] text-ice">{formatRupiah(item.budget_idr)}</p>
                                </div>
                                <div>
                                    <p className="eyebrow text-[9px]">Status</p>
                                    <p className="mt-0.5 text-[10px] text-mist capitalize">{item.status}</p>
                                </div>
                            </div>

                            <div className="mt-3 rounded-md border border-line/60 bg-white/[0.02] p-2.5">
                                <p className="eyebrow text-[9px]">Dampak yang diharapkan</p>
                                <p className="mt-1 text-[10px] leading-relaxed text-mist">{item.impact}</p>
                            </div>
                        </SectionCard>
                    ))}
                </div>

                <div className="panel flex items-start gap-3 p-4">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-safe" />
                    <p className="text-[10px] leading-relaxed text-mist">
                        Sinergi pilar struktural dan non-struktural menurunkan risiko secara berkelanjutan. Setiap
                        program dipantau terhadap target RPJMN dan rencana kontingensi daerah.
                    </p>
                </div>
            </div>
        </AppShell>
    );
}
