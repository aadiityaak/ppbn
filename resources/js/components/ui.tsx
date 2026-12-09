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
    const styles = {
        default: {
            icon: 'text-mist',
            tile: 'border-line/80 bg-white/[0.03]',
            line: 'via-mist/40',
            value: 'text-ice',
        },
        alert: {
            icon: 'text-alert',
            tile: 'border-alert/25 bg-alert/10',
            line: 'via-alert/50',
            value: 'text-alert',
        },
        ember: {
            icon: 'text-ember',
            tile: 'border-ember/25 bg-ember/10',
            line: 'via-ember/50',
            value: 'text-ember',
        },
        signal: {
            icon: 'text-signal',
            tile: 'border-signal/25 bg-signal/10',
            line: 'via-signal/50',
            value: 'text-signal',
        },
        safe: {
            icon: 'text-safe',
            tile: 'border-safe/25 bg-safe/10',
            line: 'via-safe/50',
            value: 'text-safe',
        },
    }[tone];

    return (
        <div className="panel relative overflow-hidden p-4">
            <span
                className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent opacity-70 ${styles.line}`}
            />
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-[10px] leading-tight font-semibold tracking-[0.14em] text-mist uppercase">
                        {label}
                    </p>
                    <p className={`data mt-2.5 text-[26px] leading-none font-semibold ${styles.value}`}>
                        {value}
                        {unit && <span className="ml-1 text-xs font-normal text-mist">{unit}</span>}
                    </p>
                </div>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg border ${styles.tile}`}>
                    <Icon className={`h-4 w-4 ${styles.icon}`} strokeWidth={1.8} />
                </span>
            </div>
            {footnote && (
                <p className="mt-3 border-t border-line/50 pt-2 text-[10px] leading-relaxed text-mist/75">
                    {footnote}
                </p>
            )}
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
        tone === 'ember'
            ? 'border-ember/50 bg-ember/10 text-ember'
            : 'border-signal/50 bg-signal/[0.12] text-ice shadow-[0_0_20px_-10px_rgba(63,195,255,0.9)]';

    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-all ${
                active
                    ? activeTone
                    : 'border-line/70 bg-panel-2/40 text-mist hover:border-signal/30 hover:text-ice'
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
            <header className="flex items-start justify-between gap-3 border-b border-line/50 bg-white/[0.015] px-4 py-3 sm:px-5">
                <div>
                    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                    <h2 className="text-[13px] font-semibold tracking-tight text-ice">{title}</h2>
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
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-white/[0.03]">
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
            ekstrem: '#ff5d73',
            tinggi: '#ff9d5c',
            sedang: '#fcd34d',
            rendah: '#3ddc97',
        }[level?.toLowerCase()] ?? '#3fc3ff';

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg viewBox="0 0 124 124" className="h-full w-full -rotate-90">
                <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="rgba(120,170,255,0.12)"
                    strokeWidth="9"
                />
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
                    style={{ filter: `drop-shadow(0 0 6px ${stroke})` }}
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
