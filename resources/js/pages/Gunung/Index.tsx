import { Link } from '@inertiajs/react';
import { ArrowUpRight, Mountain, Radio, Users } from 'lucide-react';
import { useState } from 'react';

import AppShell from '../../components/AppShell';
import { Chip, Progress, SectionCard } from '../../components/ui';
import { compactNumber, volcanoStatusTone } from '../../lib/format';
import type { Volcano } from '../../types';

interface Props {
    volcanoes: Volcano[];
    byStatus: Record<string, number>;
}

const levels = [
    { value: 4, label: 'Awas' },
    { value: 3, label: 'Siaga' },
    { value: 2, label: 'Waspada' },
    { value: 1, label: 'Normal' },
];

export default function GunungIndex({ volcanoes, byStatus }: Props) {
    const [level, setLevel] = useState(0);
    const visible = level ? volcanoes.filter((volcano) => volcano.status_level === level) : volcanoes;
    const totalRisk = volcanoes.reduce((sum, volcano) => sum + volcano.population_at_risk, 0);
    const siaga = (byStatus['3'] ?? 0) + (byStatus['4'] ?? 0);

    return (
        <AppShell
            title="Gunung Api"
            eyebrow="Monitoring vulkanologi"
            subtitle="Status resmi PVMBG, kawasan rawan bencana, kapasitas evakuasi, dan keterpaparan penduduk pada gunung api prioritas nasional."
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <Stat icon={Mountain} label="Gunung terpantau" value={String(volcanoes.length)} />
                    <Stat icon={Radio} label="Siaga & awas" value={String(siaga)} tone="text-alert" />
                    <Stat icon={Users} label="Jiwa dalam KRB" value={compactNumber(totalRisk)} tone="text-ember" />
                    <Stat
                        icon={Mountain}
                        label="Kapasitas evakuasi"
                        value={compactNumber(volcanoes.reduce((sum, item) => sum + item.evacuation_capacity, 0))}
                    />
                </div>

                <div className="panel flex flex-wrap items-center gap-1.5 p-3">
                    <span className="mr-1 text-[10px] text-mist">Filter status</span>
                    <Chip active={level === 0} onClick={() => setLevel(0)}>
                        Semua
                    </Chip>
                    {levels.map((item) => (
                        <Chip
                            key={item.value}
                            active={level === item.value}
                            tone={item.value >= 3 ? 'ember' : 'default'}
                            onClick={() => setLevel(item.value)}
                        >
                            {item.label}
                            <span className="data ml-1 text-[9px] text-mist/70">
                                {byStatus[String(item.value)] ?? 0}
                            </span>
                        </Chip>
                    ))}
                </div>

                <div className="grid gap-3 lg:grid-cols-2">
                    {visible.map((volcano) => {
                        const capacityRatio = volcano.population_at_risk
                            ? Math.min(
                                  100,
                                  Math.round((volcano.evacuation_capacity / volcano.population_at_risk) * 100),
                              )
                            : 0;

                        return (
                            <SectionCard
                                key={volcano.id}
                                title={volcano.name}
                                eyebrow={`${volcano.volcano_type} · ${volcano.province?.name ?? ''}`}
                                action={
                                    <span
                                        className={`text-[10px] font-semibold uppercase ${volcanoStatusTone[volcano.status_level] ?? 'text-mist'}`}
                                    >
                                        {volcano.status_label}
                                    </span>
                                }
                                bodyClassName="p-4"
                            >
                                <div className="grid grid-cols-3 gap-3">
                                    <Metric label="Ketinggian" value={`${volcano.elevation_m}`} unit="mdpl" />
                                    <Metric label="Radius KRB" value={`${volcano.krb_radius_km}`} unit="km" />
                                    <Metric label="Letusan terakhir" value={volcano.last_eruption || '—'} />
                                </div>

                                <div className="mt-4 rounded-lg border border-line/60 bg-white/[0.02] p-3">
                                    <div className="flex items-center justify-between text-[10px]">
                                        <span className="text-mist">Kapasitas evakuasi vs penduduk terpapar</span>
                                        <span className="data text-mist">{capacityRatio}%</span>
                                    </div>
                                    <div className="mt-2">
                                        <Progress
                                            value={capacityRatio}
                                            tone={
                                                capacityRatio >= 75
                                                    ? 'bg-safe'
                                                    : capacityRatio >= 50
                                                      ? 'bg-ember'
                                                      : 'bg-alert'
                                            }
                                        />
                                    </div>
                                    <div className="mt-2 flex justify-between text-[10px] text-mist">
                                        <span className="data">
                                            {compactNumber(volcano.evacuation_capacity)} kapasitas
                                        </span>
                                        <span className="data">
                                            {compactNumber(volcano.population_at_risk)} jiwa terpapar
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 flex items-center justify-between">
                                    <p className="line-clamp-1 max-w-[70%] text-[10px] text-mist/70">
                                        {volcano.description}
                                    </p>
                                    <Link
                                        href={`/gunung/${volcano.id}`}
                                        className="flex items-center gap-1 text-[11px] font-medium text-ember hover:underline"
                                    >
                                        Profil <ArrowUpRight className="h-3 w-3" />
                                    </Link>
                                </div>
                            </SectionCard>
                        );
                    })}
                </div>
            </div>
        </AppShell>
    );
}

function Stat({
    icon: Icon,
    label,
    value,
    tone = 'text-mist',
}: {
    icon: typeof Mountain;
    label: string;
    value: string;
    tone?: string;
}) {
    return (
        <div className="panel flex items-center gap-3 px-3 py-2.5">
            <Icon className={`h-4 w-4 ${tone}`} />
            <div>
                <p className="data text-lg leading-none font-semibold text-ice">{value}</p>
                <p className="mt-1 text-[10px] text-mist">{label}</p>
            </div>
        </div>
    );
}

function Metric({ label, value, unit }: { label: string; value: string; unit?: string }) {
    return (
        <div>
            <p className="eyebrow text-[9px]">{label}</p>
            <p className="data mt-1 text-sm font-semibold text-ice">
                {value}
                {unit && <span className="ml-1 text-[9px] font-normal text-mist">{unit}</span>}
            </p>
        </div>
    );
}
