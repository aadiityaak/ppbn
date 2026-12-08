import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { riskDot, riskTone } from '../lib/format';

export function StatCard({
    label,
    value,
    unit,
    icon: Icon,
    footnote,
    tone = 'default',
}: {
    label: string;
    value: string;
    unit?: string;
    icon: LucideIcon;
    footnote?: string;
    tone?: 'default' | 'alert' | 'ember' | 'signal' | 'safe';
}) {
    const iconTone = {
        default: 'text-mist',
        alert: 'text-alert',
        ember: 'text-ember',
        signal: 'text-signal',
        safe: 'text-safe',
    }[tone];

    return (
        <div className="panel relative overflow-hidden p-4">
            <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] leading-tight font-medium tracking-wide text-mist">{label}</p>
                <Icon className={`h-4 w-4 shrink-0 ${iconTone}`} strokeWidth={1.8} />
            </div>
            <p className="data mt-2 text-[26px] leading-none font-semibold text-ice">
                {value}
                {unit && <span className="ml-1 text-xs font-normal text-mist">{unit}</span>}
            </p>
            {footnote && <p className="mt-2 text-[10px] leading-relaxed text-mist/75">{footnote}</p>}
        </div>
    );
}

export function RiskBadge({ level, className = '' }: { level: string; className?: string }) {
    const key = level?.toLowerCase() || 'rendah';
    const tone = riskTone[key] ?? 'bg-white/5 text-mist border-line';

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ${tone} ${className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${riskDot[key] ?? 'bg-mist'}`} />
            {level}
        </span>
    );
}

export function Chip({
    active,
    children,
    onClick,
    tone = 'default',
}: {
    active?: boolean;
    children: ReactNode;
    onClick?: () => void;
    tone?: 'default' | 'ember';
}) {
    const activeTone =
        tone === 'ember' ? 'border-ember/50 bg-ember/15 text-ice' : 'border-signal/50 bg-signal/10 text-ice';

    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                active ? activeTone : 'border-line bg-panel/60 text-mist hover:border-line hover:text-ice'
            }`}
        >
            {children}
        </button>
    );
}

export function SectionCard({
    title,
    eyebrow,
    action,
    children,
    className = '',
    bodyClassName = 'p-4 sm:p-5',
}: {
    title: string;
    eyebrow?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
}) {
    return (
        <section className={`panel ${className}`}>
            <header className="flex items-start justify-between gap-3 border-b border-line/60 px-4 py-3 sm:px-5">
                <div>
                    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                    <h2 className="text-sm font-semibold tracking-tight text-ice">{title}</h2>
                </div>
                {action}
            </header>
            <div className={bodyClassName}>{children}</div>
        </section>
    );
}

export function Progress({ value, tone = 'bg-ember' }: { value: number; tone?: string }) {
    const width = Math.max(0, Math.min(100, value));

    return (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <div className={`h-full rounded-full ${tone}`} style={{ width: `${width}%` }} />
        </div>
    );
}

export function ScoreRing({ score, level, size = 132 }: { score: number; level: string; size?: number }) {
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (Math.min(100, score) / 100) * circumference;
    const stroke =
        {
            ekstrem: '#fb5a6a',
            tinggi: '#ff8a3d',
            sedang: '#fcd34d',
            rendah: '#34d399',
        }[level?.toLowerCase()] ?? '#38bdf8';

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg viewBox="0 0 124 124" className="h-full w-full -rotate-90">
                <circle cx="62" cy="62" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9" />
                <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke={stroke}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="data text-3xl font-semibold text-ice">{score}</span>
                <span className="text-[9px] font-medium tracking-[0.2em] text-mist uppercase">/ 100</span>
            </div>
        </div>
    );
}

export function Empty({ children }: { children: ReactNode }) {
    return (
        <div className="rounded-lg border border-dashed border-line px-4 py-10 text-center text-xs text-mist">
            {children}
        </div>
    );
}

export function FeedBadge({ children }: { children: ReactNode }) {
    return (
        <span className="inline-flex items-center gap-1.5 rounded border border-line bg-white/[0.02] px-2 py-1 text-[10px] font-medium text-mist">
            {children}
        </span>
    );
}
