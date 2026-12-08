import { Head, useForm } from '@inertiajs/react';
import { ArrowRight, LockKeyhole, Map, ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';

import ThemeToggle from '../../components/ThemeToggle';
import Globe from '../../welcome/Globe';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/login', { preserveScroll: true });
    };

    return (
        <>
            <Head title="Masuk — Pemetaan Penanggulangan Bencana Nasional" />

            <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12 sm:px-6">
                {/* Globe reads as a scene behind the card: pinned bottom-right, nudged past the edge like a crop. */}
                <div className="absolute right-0 bottom-0 translate-x-[12%] translate-y-[20%]" aria-hidden>
                    <Globe className="opacity-90" />
                </div>
                {/* Fixed vertical fade keeps the card legible over the globe without dimming the dots themselves. */}
                <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--color-abyss)_28%,color-mix(in_oklab,var(--color-abyss)_55%,transparent)_62%,transparent_100%)]" />

                <header className="absolute inset-x-0 top-0 flex items-center justify-end px-5 py-5 sm:px-8">
                    <ThemeToggle />
                </header>

                <section className="relative w-full max-w-md">
                    <div className="pointer-events-none absolute -inset-x-6 -inset-y-8 rounded-[28px] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.12),transparent_70%)]" />

                    <div className="panel relative overflow-hidden border-line/70 bg-panel/85 p-7 shadow-[0_40px_120px_-48px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-8">
                        <div className="flex items-center gap-3">
                            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-ember/30 bg-gradient-to-br from-ember/25 to-ember/5">
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-5 w-5 text-ember"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                >
                                    <path d="M3 19h18L14 6l-3.2 5.4L8.6 8.2 3 19Z" strokeLinejoin="round" />
                                    <circle cx="17.5" cy="5.5" r="1.6" fill="currentColor" stroke="none" />
                                </svg>
                                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-panel bg-alert" />
                            </span>
                            <div>
                                <p className="text-sm font-semibold tracking-tight text-ice">Pemetaan Bencana</p>
                                <p className="eyebrow text-[9px] text-ember/80">Nasional · Indonesia</p>
                            </div>
                        </div>

                        <p className="eyebrow mt-7">Akses operator</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ice">Masuk ke command center</h1>
                        <p className="mt-1.5 text-xs leading-relaxed text-mist">
                            Gunakan akun yang diberikan administrator. Semua halaman data memerlukan sesi login.
                        </p>

                        <form onSubmit={submit} className="mt-6 space-y-4">
                            <label className="block">
                                <span className="mb-1.5 block text-[11px] font-medium text-ice">Email</span>
                                <input
                                    type="email"
                                    name="email"
                                    autoComplete="username"
                                    autoFocus
                                    required
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    placeholder="nama@instansi.go.id"
                                    className="w-full rounded-md border border-line bg-abyss/50 px-3 py-2.5 text-sm text-ice placeholder:text-mist/50 focus:border-signal/60 focus:ring-2 focus:ring-signal/15 focus:outline-none"
                                />
                                {form.errors.email && (
                                    <span className="mt-1 block text-[10px] text-alert">{form.errors.email}</span>
                                )}
                            </label>

                            <label className="block">
                                <span className="mb-1.5 block text-[11px] font-medium text-ice">Kata sandi</span>
                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-mist/60" />
                                    <input
                                        type="password"
                                        name="password"
                                        autoComplete="current-password"
                                        required
                                        value={form.data.password}
                                        onChange={(event) => form.setData('password', event.target.value)}
                                        placeholder="••••••••"
                                        className="w-full rounded-md border border-line bg-abyss/50 py-2.5 pr-3 pl-9 text-sm text-ice placeholder:text-mist/50 focus:border-signal/60 focus:ring-2 focus:ring-signal/15 focus:outline-none"
                                    />
                                </div>
                                {form.errors.password && (
                                    <span className="mt-1 block text-[10px] text-alert">{form.errors.password}</span>
                                )}
                            </label>

                            <label className="flex items-center gap-2 text-[11px] text-mist">
                                <input
                                    type="checkbox"
                                    checked={form.data.remember}
                                    onChange={(event) => form.setData('remember', event.target.checked)}
                                    className="h-3.5 w-3.5 rounded border-line bg-abyss accent-ember"
                                />
                                Ingat saya di perangkat ini
                            </label>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex w-full items-center justify-center gap-2 rounded-md bg-ember px-3 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                                {form.processing ? 'Memeriksa…' : 'Masuk'}
                                {!form.processing && <ArrowRight className="h-3.5 w-3.5" />}
                            </button>
                        </form>

                        <p className="mt-6 flex items-start gap-2 border-t border-line/60 pt-4 text-[10px] leading-relaxed text-mist/70">
                            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>
                                Lupa kata sandi atau butuh akun baru? Hubungi administrator sistem. Percobaan masuk
                                dibatasi lima kali per menit.
                            </span>
                        </p>
                    </div>

                    <p className="mt-5 flex items-center justify-center gap-2 text-[10px] text-mist/70">
                        <Map className="h-3.5 w-3.5" />
                        Data operasional tidak ditampilkan ke publik.
                    </p>
                </section>
            </div>
        </>
    );
}
