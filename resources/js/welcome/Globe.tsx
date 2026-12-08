import { useEffect, useRef } from 'react';

import { LAND_MASK } from '../lib/landmask';
import { useTheme } from '../lib/theme';

/**
 * Decorative rotating globe behind the login card. Land comes from a Natural Earth 110m raster (`lib/landmask`), so
 * there is no fetch and no projection library: points are sampled on the unit sphere and drawn orthographically,
 * with the back hemisphere dropped and dimmed near the limb. Canvas keeps ~6k dots at 60 fps.
 */

/** Raster resolution in degrees; the mask in `lib/landmask` is a 360×180 bit grid. */
const CELL = 1;
const COLS = 360;
const ROWS = 180;
/** Angular distance between dots along a parallel at the equator. */
const STEP = 1.4;

const LAND_BYTES = atob(LAND_MASK);

type Point = { x: number; y: number; z: number };

function isLand(lat: number, lon: number): boolean {
    // The raster is packed south row first (bit 0 is 90°S), so the row index counts up from the pole.
    const row = Math.floor((lat + 90) / CELL);
    const col = Math.floor((lon + 180) / CELL);

    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false;

    const bit = row * COLS + col;

    return ((LAND_BYTES.charCodeAt(bit >> 3) >> (7 - (bit & 7))) & 1) === 1;
}

function landPoints(): Point[] {
    const points: Point[] = [];

    // 84°N to 56°S: the polar caps only crowd the rim, and Antarctica adds no shape to the silhouette.
    for (let lat = -56; lat <= 84; lat += STEP) {
        // Longitudes spread by 1/cos(lat) so the dots keep an even area on screen instead of bunching at the poles.
        const step = STEP / Math.max(Math.cos((lat * Math.PI) / 180), 0.08);
        const phi = (lat * Math.PI) / 180;
        const ring = Math.cos(phi);

        for (let lon = -180; lon < 180; lon += step) {
            if (!isLand(lat, lon)) continue;

            const lambda = (lon * Math.PI) / 180;

            points.push({ x: ring * Math.sin(lambda), y: Math.sin(phi), z: ring * Math.cos(lambda) });
        }
    }

    return points;
}

const POINTS = landPoints();

const MERIDIANS = Array.from({ length: 12 }, (_, index) => (index * Math.PI) / 6);
const PARALLELS = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
const TILT = -0.32;
/**
 * Alert markers: real hazard sites world-wide, each drifting in a small circle so it visibly moves. Sites are spread
 * across longitudes on purpose, so several dots stay on the front hemisphere at every rotation angle.
 */
const MARKERS: { lat: number; lon: number; drift: number; seconds: number; offset: number }[] = [
    { lat: -8.11, lon: 112.92, drift: 11, seconds: 11, offset: 0.0 }, // Semeru
    { lat: -7.54, lon: 110.45, drift: 9, seconds: 13, offset: 0.37 }, // Merapi
    { lat: 2.78, lon: 125.41, drift: 12, seconds: 9, offset: 0.62 }, // Karangetang
    { lat: -8.34, lon: 123.25, drift: 8, seconds: 12, offset: 0.18 }, // Lewotobi
    { lat: -6.2, lon: 106.85, drift: 13, seconds: 10, offset: 0.81 }, // Jakarta
    { lat: -8.25, lon: 116.36, drift: 10, seconds: 14, offset: 0.45 }, // Rinjani
    { lat: 35.36, lon: 138.73, drift: 10, seconds: 12, offset: 0.71 }, // Fuji
    { lat: -39.42, lon: 175.82, drift: 12, seconds: 15, offset: 0.24 }, // Ruapehu
    { lat: -39.42, lon: -71.93, drift: 11, seconds: 10, offset: 0.9 }, // Villarrica
    { lat: 37.75, lon: 14.99, drift: 9, seconds: 13, offset: 0.53 }, // Etna
    { lat: 19.42, lon: -155.29, drift: 10, seconds: 11, offset: 0.08 }, // Kilauea
    { lat: -0.68, lon: 36.43, drift: 12, seconds: 14, offset: 0.66 }, // Kenya
    { lat: 56.06, lon: -160.64, drift: 11, seconds: 9, offset: 0.31 }, // Alaska
    { lat: -16.09, lon: -68.13, drift: 10, seconds: 12, offset: 0.77 }, // Illimani
];

/** Slow circular drift around the site, in degrees. */
function markerSpot(marker: (typeof MARKERS)[number], time: number): [number, number] {
    const angle = (time / marker.seconds + marker.offset) * Math.PI * 2;

    return [marker.lat + Math.sin(angle) * marker.drift, marker.lon + Math.cos(angle) * marker.drift * 1.3];
}

interface Scale {
    radius: number;
    centerX: number;
    centerY: number;
}

/** Rotates around the polar axis, tilts the axis toward the viewer, then flattens to the screen. */
function project(x: number, y: number, z: number, spin: number, scale: Scale): [number, number, number] {
    const cosSpin = Math.cos(spin);
    const sinSpin = Math.sin(spin);
    const x1 = x * cosSpin + z * sinSpin;
    const z1 = z * cosSpin - x * sinSpin;
    const y2 = y * Math.cos(TILT) - z1 * Math.sin(TILT);
    const z2 = z1 * Math.cos(TILT) + y * Math.sin(TILT);

    return [scale.centerX + x1 * scale.radius, scale.centerY - y2 * scale.radius, z2];
}

function drawGlobe(canvas: HTMLCanvasElement, spin: number, time: number, light: boolean): void {
    const box = canvas.getBoundingClientRect();
    const size = Math.min(box.width, box.height);

    if (size === 0) return;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    if (canvas.width !== Math.round(size * ratio)) {
        canvas.width = Math.round(size * ratio);
        canvas.height = Math.round(size * ratio);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const scale: Scale = { radius: size * 0.5, centerX: size / 2, centerY: size / 2 };
    const tone = light ? [16, 61, 92] : [125, 211, 252];
    const rgba = (rgb: number[], alpha: number) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;

    // Atmosphere: a soft halo and the horizon disc, so the dots read as a sphere rather than a flat map.
    const halo = ctx.createRadialGradient(
        scale.centerX,
        scale.centerY,
        scale.radius * 0.72,
        scale.centerX,
        scale.centerY,
        scale.radius * 1.32,
    );
    halo.addColorStop(0, rgba(tone, light ? 0.16 : 0.22));
    halo.addColorStop(0.62, rgba(tone, light ? 0.05 : 0.08));
    halo.addColorStop(1, rgba(tone, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = rgba(tone, light ? 0.05 : 0.075);
    ctx.beginPath();
    ctx.arc(scale.centerX, scale.centerY, scale.radius, 0, Math.PI * 2);
    ctx.fill();

    // Graticule, front half only, faint enough to sit behind the land dots.
    ctx.lineWidth = Math.max(0.5, size * 0.0009);
    ctx.strokeStyle = rgba(tone, light ? 0.14 : 0.17);
    ctx.setLineDash([size * 0.006, size * 0.008]);

    const trace = (samples: [number, number][], depth: number[]) => {
        ctx.beginPath();
        let drawing = false;

        samples.forEach(([x, y], index) => {
            if (depth[index] > 0) {
                if (drawing) ctx.lineTo(x, y);
                else ctx.moveTo(x, y);
            }
            drawing = depth[index] > 0;
        });

        ctx.stroke();
    };

    MERIDIANS.forEach((lon) => {
        const samples: [number, number][] = [];
        const visible: number[] = [];

        for (let lat = -90; lat <= 90; lat += 4) {
            const phi = (lat * Math.PI) / 180;
            const ring = Math.cos(phi);
            const [x, y, depth] = project(ring * Math.sin(lon), Math.sin(phi), ring * Math.cos(lon), spin, scale);
            samples.push([x, y]);
            visible.push(depth);
        }

        trace(samples, visible);
    });

    PARALLELS.forEach((lat) => {
        const phi = (lat * Math.PI) / 180;
        const samples: [number, number][] = [];
        const visible: number[] = [];

        for (let lon = -180; lon <= 180; lon += 4) {
            const lambda = (lon * Math.PI) / 180;
            const [x, y, depth] = project(
                Math.cos(phi) * Math.sin(lambda),
                Math.sin(phi),
                Math.cos(phi) * Math.cos(lambda),
                spin,
                scale,
            );
            samples.push([x, y]);
            visible.push(depth);
        }

        trace(samples, visible);
    });

    ctx.setLineDash([]);

    // Land dots, bucketed by depth so one fill covers each brightness band.
    const bands = 5;
    const paths = Array.from({ length: bands }, () => new Path2D());
    const radius = Math.max(0.9, size * 0.0034);

    POINTS.forEach((point) => {
        const [x, y, depth] = project(point.x, point.y, point.z, spin, scale);

        if (depth <= 0.02) return;

        const band = Math.min(bands - 1, Math.floor(depth * bands));
        const path = paths[band];
        path.moveTo(x + radius, y);
        path.arc(x, y, radius, 0, Math.PI * 2);
    });

    paths.forEach((path, band) => {
        const alpha = 0.1 + (band / bands) * 0.78;
        ctx.fillStyle = rgba(tone, light ? alpha * 0.9 : alpha);
        ctx.fill(path);
    });

    // Terminator: the rim gets a light arc so the rotation has a fixed horizon.
    ctx.strokeStyle = rgba(tone, light ? 0.24 : 0.3);
    ctx.lineWidth = Math.max(0.7, size * 0.0014);
    ctx.beginPath();
    ctx.arc(scale.centerX, scale.centerY, scale.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Live alerts: opaque red cores with a contrast ring and pulsing halo, so they read over pale land dots.
    const dot = Math.max(2.6, size * 0.0072);
    const core = light ? [185, 28, 28] : [248, 113, 113];
    const ring = light ? [255, 255, 255] : [69, 10, 10];

    MARKERS.forEach((marker) => {
        const [lat, lon] = markerSpot(marker, time);
        const phi = (lat * Math.PI) / 180;
        const lambda = (lon * Math.PI) / 180;
        const [x, y, depth] = project(
            Math.cos(phi) * Math.sin(lambda),
            Math.sin(phi),
            Math.cos(phi) * Math.cos(lambda),
            spin,
            scale,
        );

        if (depth <= 0.04) return;

        const fade = Math.min(1, (depth - 0.04) / 0.2);
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + marker.offset * 6.28);
        const halo = dot * 3 * (1 + pulse * 0.55);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, halo);
        glow.addColorStop(0, `rgba(${core.join(',')}, ${0.42 * fade})`);
        glow.addColorStop(0.45, `rgba(${core.join(',')}, ${0.16 * fade})`);
        glow.addColorStop(1, `rgba(${core.join(',')}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, halo, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${ring.join(',')}, ${0.85 * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, dot * 1.7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${core.join(',')}, ${fade})`;
        ctx.beginPath();
        ctx.arc(x, y, dot, 0, Math.PI * 2);
        ctx.fill();
    });
}

export default function Globe({ className = '' }: { className?: string }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const theme = useTheme();
    const light = theme === 'light';

    useEffect(() => {
        const element = canvas.current;
        if (!element) return;

        const start = performance.now();

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            drawGlobe(element, 0.4, 0, light);

            return;
        }

        let frame = 0;
        let last = performance.now();
        let spin = 0.4;

        const tick = (now: number) => {
            spin += ((now - last) / 1000) * 0.085;
            last = now;
            drawGlobe(element, spin, (now - start) / 1000, light);
            frame = requestAnimationFrame(tick);
        };

        const resize = () => drawGlobe(element, spin, (performance.now() - start) / 1000, light);

        frame = requestAnimationFrame(tick);
        window.addEventListener('resize', resize);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('resize', resize);
        };
    }, [light]);

    return (
        <canvas
            ref={canvas}
            aria-hidden
            className={`pointer-events-none h-[min(88vw,420px)] w-[min(88vw,420px)] md:h-[min(75vmax,1100px)] md:w-[min(75vmax,1100px)] ${className}`}
        />
    );
}
