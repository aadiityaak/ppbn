import { Moon, Sun } from 'lucide-react';

import { toggleTheme, useTheme } from '../lib/theme';

export default function ThemeToggle({ className = '' }: { className?: string }) {
    const theme = useTheme();
    const label = theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang';

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={label}
            title={label}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-md border border-line/80 bg-panel/70 text-mist transition-colors hover:border-line hover:text-ice ${className}`}
        >
            {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
        </button>
    );
}
