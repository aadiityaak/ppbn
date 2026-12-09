import { router, useForm } from '@inertiajs/react';
import { KeyRound, ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';

import AppShell from '../../components/AppShell';
import { Empty, SectionCard } from '../../components/ui';
import { roleLabel } from '../../lib/auth';
import type { AuthUser, Role } from '../../types';

interface UserRow extends AuthUser {
    can_edit: boolean;
    can_delete: boolean;
}

interface Props {
    users: UserRow[];
    roles: Role[];
    counts: Record<string, number>;
    total: number;
    current: number;
    is_super: boolean;
}

const roleTone: Record<Role, string> = {
    user: 'border-line bg-panel-2 text-mist',
    admin: 'border-signal/40 bg-signal/10 text-signal',
    super_admin: 'border-ember/40 bg-ember/10 text-ember',
};

export default function PenggunaIndex({ users, roles, counts, total, current, is_super }: Props) {
    const form = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'user',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/pengguna', {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <AppShell
            title="Manajemen Pengguna"
            eyebrow="Kontrol akses"
            subtitle="Hanya pengguna dengan sesi aktif yang dapat membuka data. Super admin mengatur seluruh akun; admin hanya dapat membuat dan mengelola akun user."
        >
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                        { label: 'Total akun', value: total, icon: Users, tone: 'text-ice' },
                        { label: 'User', value: counts.user ?? 0, icon: Users, tone: 'text-mist' },
                        { label: 'Admin', value: counts.admin ?? 0, icon: ShieldCheck, tone: 'text-signal' },
                        { label: 'Super admin', value: counts.super_admin ?? 0, icon: KeyRound, tone: 'text-ember' },
                    ].map((stat) => (
                        <div key={stat.label} className="panel px-4 py-3">
                            <div className="flex items-center justify-between">
                                <p className="eyebrow">{stat.label}</p>
                                <stat.icon className={`h-3.5 w-3.5 ${stat.tone}`} />
                            </div>
                            <p className={`data mt-1 text-2xl font-semibold ${stat.tone}`}>{stat.value}</p>
                        </div>
                    ))}
                </div>

                <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
                    <SectionCard title="Buat akun" eyebrow="Akses baru" bodyClassName="p-4 sm:p-5">
                        <form onSubmit={submit} className="space-y-3">
                            <Field label="Nama lengkap" error={form.errors.name}>
                                <input
                                    value={form.data.name}
                                    onChange={(event) => form.setData('name', event.target.value)}
                                    placeholder="Nama pengguna"
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Email" error={form.errors.email}>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                    placeholder="nama@instansi.go.id"
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Kata sandi" error={form.errors.password}>
                                <input
                                    type="password"
                                    value={form.data.password}
                                    onChange={(event) => form.setData('password', event.target.value)}
                                    placeholder="Minimal 8 karakter"
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Ulangi kata sandi" error={form.errors.password_confirmation}>
                                <input
                                    type="password"
                                    value={form.data.password_confirmation}
                                    onChange={(event) => form.setData('password_confirmation', event.target.value)}
                                    placeholder="Ketik ulang kata sandi"
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Peran" error={form.errors.role}>
                                <select
                                    value={form.data.role}
                                    onChange={(event) => form.setData('role', event.target.value)}
                                    className={inputClass}
                                >
                                    {roles
                                        .filter((role) => is_super || role === 'user')
                                        .map((role) => (
                                            <option key={role} value={role}>
                                                {roleLabel[role]}
                                            </option>
                                        ))}
                                </select>
                            </Field>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="flex w-full items-center justify-center gap-2 rounded-md bg-[linear-gradient(90deg,#2f9dff,#2563eb)] px-3 py-2 text-xs font-semibold text-white shadow-[0_12px_30px_-14px_rgba(47,157,255,0.7)] hover:opacity-90 disabled:opacity-50"
                            >
                                <UserPlus className="h-3.5 w-3.5" />
                                {form.processing ? 'Menyimpan…' : 'Buat akun'}
                            </button>
                        </form>
                    </SectionCard>

                    <SectionCard
                        title="Daftar akun"
                        eyebrow={`${total} akun terdaftar`}
                        bodyClassName="p-0"
                        action={<span className="text-[10px] text-mist">Peran menentukan akses operasional</span>}
                    >
                        {users.length === 0 ? (
                            <div className="p-4">
                                <Empty>Belum ada akun.</Empty>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[620px] text-left">
                                    <thead>
                                        <tr className="border-b border-line/60 text-[10px] tracking-wider text-mist uppercase">
                                            <th className="px-4 py-2.5 font-medium">Pengguna</th>
                                            <th className="px-4 py-2.5 font-medium">Peran</th>
                                            <th className="px-4 py-2.5 font-medium">Dibuat</th>
                                            <th className="px-4 py-2.5 text-right font-medium">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map((user) => (
                                            <Row
                                                key={user.id}
                                                user={user}
                                                roles={roles}
                                                isSelf={user.id === current}
                                                isSuper={is_super}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </SectionCard>
                </div>
            </div>
        </AppShell>
    );
}

function Row({ user, roles, isSelf, isSuper }: { user: UserRow; roles: Role[]; isSelf: boolean; isSuper: boolean }) {
    const form = useForm({ role: user.role });
    const initials = user.name
        .split(' ')
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

    const save = () => {
        form.patch(`/pengguna/${user.id}`, { preserveScroll: true });
    };

    const remove = () => {
        if (window.confirm(`Hapus akun ${user.email}? Tindakan ini tidak dapat dibatalkan.`)) {
            router.delete(`/pengguna/${user.id}`, { preserveScroll: true });
        }
    };

    return (
        <tr className="border-b border-line/40 last:border-0">
            <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded border border-line bg-panel-2 text-[10px] font-semibold text-ice">
                        {initials}
                    </span>
                    <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-xs font-medium text-ice">
                            {user.name}
                            {isSelf && (
                                <span className="rounded bg-signal/10 px-1.5 py-0.5 text-[9px] text-signal">Anda</span>
                            )}
                        </p>
                        <p className="truncate text-[10px] text-mist">{user.email}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                {user.can_edit ? (
                    <div className="flex items-center gap-2">
                        <select
                            value={form.data.role}
                            onChange={(event) => form.setData('role', event.target.value as Role)}
                            className="rounded-md border border-line bg-panel px-2 py-1 text-[11px] text-ice focus:border-signal/60 focus:outline-none"
                        >
                            {roles
                                .filter((role) => isSuper || role === 'user')
                                .map((role) => (
                                    <option key={role} value={role}>
                                        {roleLabel[role]}
                                    </option>
                                ))}
                        </select>
                        {form.data.role !== user.role && (
                            <button
                                type="button"
                                onClick={save}
                                disabled={form.processing}
                                className="rounded border border-signal/40 bg-signal/10 px-2 py-1 text-[10px] font-medium text-signal hover:bg-signal/20 disabled:opacity-50"
                            >
                                Simpan
                            </button>
                        )}
                    </div>
                ) : (
                    <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleTone[user.role]}`}
                    >
                        {roleLabel[user.role]}
                    </span>
                )}
                {form.errors.role && <p className="mt-1 text-[10px] text-alert">{form.errors.role}</p>}
            </td>
            <td className="px-4 py-3 text-[10px] text-mist">
                {new Date(user.created_at).toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                })}
            </td>
            <td className="px-4 py-3 text-right">
                {user.can_delete ? (
                    <button
                        type="button"
                        onClick={remove}
                        aria-label={`Hapus ${user.name}`}
                        title="Hapus akun"
                        className="rounded border border-line p-1.5 text-mist transition-colors hover:border-alert/40 hover:bg-alert/10 hover:text-alert"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                ) : (
                    <span className="text-[10px] text-mist/50">—</span>
                )}
            </td>
        </tr>
    );
}

const inputClass =
    'w-full rounded-md border border-line bg-panel/70 px-2.5 py-2 text-xs text-ice placeholder:text-mist/50 focus:border-signal/60 focus:ring-2 focus:ring-signal/15 focus:outline-none';

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <label className="block">
            <span className="mb-1 block text-[10px] font-medium text-ice">{label}</span>
            {children}
            {error && <span className="mt-1 block text-[10px] text-alert">{error}</span>}
        </label>
    );
}
