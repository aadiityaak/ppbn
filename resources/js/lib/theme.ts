import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'ppbn-theme';
const listeners = new Set<() => void>();

function systemTheme(): Theme {
    if (typeof window === 'undefined') {
        return 'dark';
    }

    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function getTheme(): Theme {
    if (typeof document === 'undefined') {
        return 'dark';
    }

    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyThemeColor(theme: Theme): void {
    document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', theme === 'light' ? '#eef3fa' : '#070f1f');
}

export function setTheme(theme: Theme): void {
    if (typeof document === 'undefined') {
        return;
    }

    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    applyThemeColor(theme);

    try {
        window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Storage may be unavailable in private browsing.
    }

    listeners.forEach((listener) => listener());
}

export function initTheme(): void {
    if (typeof document === 'undefined') {
        return;
    }

    if (document.documentElement.dataset.theme) {
        applyThemeColor(getTheme());
        return;
    }

    let stored: string | null = null;
    try {
        stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
        // Ignore unavailable storage.
    }

    setTheme(stored === 'light' || stored === 'dark' ? stored : systemTheme());
}

export function toggleTheme(): void {
    setTheme(getTheme() === 'light' ? 'dark' : 'light');
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);

    return () => listeners.delete(listener);
}

export function useTheme(): Theme {
    return useSyncExternalStore(subscribe, getTheme, () => 'dark');
}
