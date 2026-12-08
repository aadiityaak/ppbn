export function formatNumber(value: number | null | undefined): string {
    if (value === null || value === undefined) {
        return '—';
    }

    return new Intl.NumberFormat('id-ID').format(value);
}

export function compactNumber(value: number | null | undefined): string {
    if (value === null || value === undefined) {
        return '—';
    }
    if (value >= 1_000_000) {
        return `${(value / 1_000_000).toFixed(1).replace('.', ',')} jt`;
    }
    if (value >= 1_000) {
        return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1).replace('.', ',')} rb`;
    }

    return String(value);
}

export function formatRupiah(value: number | null | undefined): string {
    if (!value) {
        return '—';
    }
    if (value >= 1_000_000_000_000) {
        return `Rp ${(value / 1_000_000_000_000).toFixed(2).replace('.', ',')} T`;
    }
    if (value >= 1_000_000_000) {
        return `Rp ${(value / 1_000_000_000).toFixed(1).replace('.', ',')} M`;
    }
    if (value >= 1_000_000) {
        return `Rp ${(value / 1_000_000).toFixed(1).replace('.', ',')} jt`;
    }

    return `Rp ${formatNumber(value)}`;
}

export function formatDateTime(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
    });
}

export function timeAgo(value: string | null | undefined): string {
    if (!value) {
        return '—';
    }
    const diff = Date.now() - new Date(value).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) {
        return 'baru saja';
    }
    if (minutes < 60) {
        return `${minutes} menit lalu`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return `${hours} jam lalu`;
    }

    return `${Math.floor(hours / 24)} hari lalu`;
}

export const riskTone: Record<string, string> = {
    ekstrem: 'bg-alert/15 text-alert border-alert/40',
    tinggi: 'bg-ember/15 text-ember border-ember/40',
    sedang: 'bg-amber-300/10 text-amber-300 border-amber-300/30',
    rendah: 'bg-safe/10 text-safe border-safe/30',
};

export const riskDot: Record<string, string> = {
    ekstrem: 'bg-alert',
    tinggi: 'bg-ember',
    sedang: 'bg-amber-300',
    rendah: 'bg-safe',
};

export const statusTone: Record<string, string> = {
    tanggap: 'bg-alert/15 text-alert border-alert/40',
    siaga: 'bg-ember/15 text-ember border-ember/40',
    waspada: 'bg-amber-300/10 text-amber-300 border-amber-300/30',
    terkendali: 'bg-safe/10 text-safe border-safe/30',
    normal: 'bg-safe/10 text-safe border-safe/30',
    selesai: 'bg-slate-500/10 text-mist border-line',
};

export const cycleLabel: Record<string, string> = {
    pra: 'Pra Bencana',
    saat: 'Saat Bencana',
    pasca: 'Pasca Bencana',
};

export const clusterLabel: Record<string, string> = {
    logistik: 'Logistik',
    pengungsian: 'Pengungsian & Perlindungan',
    sar: 'Pencarian & Penyelamatan',
    kesehatan: 'Kesehatan',
    pendidikan: 'Pendidikan',
    sarpras: 'Sarana & Prasarana',
    ekonomi: 'Ekonomi',
    pemulihan: 'Pemulihan Dini',
};

export const volcanoStatusTone: Record<number, string> = {
    1: 'text-emerald-300',
    2: 'text-amber-300',
    3: 'text-ember',
    4: 'text-alert',
};
