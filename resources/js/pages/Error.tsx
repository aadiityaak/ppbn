import { Head } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';

import ThemeToggle from '../components/ThemeToggle';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

const fallback: Record<number, string> = {
    403: 'Akses ditolak',
    404: 'Halaman tidak ditemukan',
    419: 'Sesi kedaluwarsa, silakan masuk kembali',
    429: 'Terlalu banyak permintaan',
    500: 'Terjadi kesalahan pada server',
};

export default function Error({ error }: Props) {
    const message = fallback[error.status] ?? error.message;

    return (
        <>
            <Head title={`${error.status} — Pemetaan Penanggulangan Bencana Nasional`} />

            <div className="flex min-h-screen flex-col bg-abyss text-ice">
                <div className="flex justify-end p-4">
                    <ThemeToggle />
                </div>
                <main className="flex flex-1 items-center justify-center px-6 pb-20">
                    <div className="flex max-w-lg items-start gap-4">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-alert/30 bg-alert/10">
                            <TriangleAlert className="h-5 w-5 text-alert" />
                        </span>
                        <div>
                            <p className="data text-xs text-mist">{error.status}</p>
                            <h1 className="mt-1 text-xl font-semibold tracking-tight text-ice">{message}</h1>
                            <a href="/" className="mt-4 inline-flex text-xs font-medium text-signal hover:underline">
                                Kembali ke ringkasan nasional
                            </a>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
