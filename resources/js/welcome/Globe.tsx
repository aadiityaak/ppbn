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
type Vector = [number, number, number];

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

/** Every land dot actually drawn, with the lat/lon it was sampled at. Routes ride these, never raster cell centres. */
const GRID = POINTS.map((point): { vec: Vector; lat: number; lon: number } => ({
    vec: [point.x, point.y, point.z],
    lat: (Math.asin(point.y) * 180) / Math.PI,
    lon: (Math.atan2(point.x, point.z) * 180) / Math.PI,
}));

const GRID_CELL = 2;
const GRID_BUCKETS = new Map<number, number[]>();

function bucketKey(latCell: number, lonCell: number): number {
    return (latCell + 45) * 256 + (lonCell + 90);
}

GRID.forEach((dot, index) => {
    const key = bucketKey(Math.floor(dot.lat / GRID_CELL), Math.floor(dot.lon / GRID_CELL));
    const bucket = GRID_BUCKETS.get(key);

    if (bucket) bucket.push(index);
    else GRID_BUCKETS.set(key, [index]);
});

/** Angle between two surface vectors, in radians. */
function angle(a: Vector, b: Vector): number {
    return Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
}

/**
 * The dot grid is not contiguous at every resolution — dots sit 1.4° apart at the equator and every consecutive pair
 * is drawn, so a route is a walk over neighbouring dots. `LINK_DEG` is the longest hop allowed between two dots.
 */
const LINK_DEG = 2.2;
/** Dots in 2° buckets, but a link may reach into the next bucket over. */
const LINK_CELLS = Math.ceil(LINK_DEG / GRID_CELL);
const NEIGHBOURS: number[][] = GRID.map(() => []);

GRID.forEach((dot, index) => {
    const latCell = Math.floor(dot.lat / GRID_CELL);
    const lonCell = Math.floor(dot.lon / GRID_CELL);
    const limit = (LINK_DEG * Math.PI) / 180;

    for (let dLat = -LINK_CELLS; dLat <= LINK_CELLS; dLat += 1) {
        for (let dLon = -LINK_CELLS; dLon <= LINK_CELLS; dLon += 1) {
            const bucket = GRID_BUCKETS.get(bucketKey(latCell + dLat, lonCell + dLon));

            if (!bucket) continue;

            for (const other of bucket) {
                if (other <= index) continue;
                if (angle(dot.vec, GRID[other].vec) > limit) continue;

                NEIGHBOURS[index].push(other);
                NEIGHBOURS[other].push(index);
            }
        }
    }
});

const MERIDIANS = Array.from({ length: 12 }, (_, index) => (index * Math.PI) / 6);
const PARALLELS = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
const TILT = -0.32;
/**
 * Alert dots: each one travels between two real hazard sites on the same landmass, following the land raster, so a
 * dot only ever sits on a cell the globe already paints. Pairs are regional on purpose — a dot that hops an ocean
 * reads as floating, which is exactly what we do not want.
 */
const SITES = {
    cotopaxi: [-0.68, -78.44],
    llullaillaco: [-24.72, -68.53],
    sabancaya: [-15.79, -71.86],
    villarrica: [-39.42, -71.93],
    popo: [19.02, -98.62],
    rainier: [46.85, -121.76],
    yellowstone: [44.43, -110.59],
    changbaishan: [41.99, 128.08],
    klyuchevskoy: [56.06, 160.64],
    elbrus: [43.35, 42.44],
    damavand: [35.95, 52.11],
    etna: [37.75, 14.99],
    santorini: [36.4, 25.4],
    erta_ale: [13.6, 40.66],
    longonot: [-0.91, 36.45],
    nyamuragira: [-1.41, 29.2],
} satisfies Record<string, [number, number]>;

type SiteName = keyof typeof SITES;

const LEGS: { from: SiteName; to: SiteName; seconds: number; offset: number }[] = [
    { from: 'villarrica', to: 'cotopaxi', seconds: 15, offset: 0 },
    { from: 'sabancaya', to: 'cotopaxi', seconds: 12, offset: 0.22 },
    { from: 'llullaillaco', to: 'villarrica', seconds: 12, offset: 0.44 },
    { from: 'popo', to: 'rainier', seconds: 14, offset: 0.61 },
    { from: 'rainier', to: 'yellowstone', seconds: 9, offset: 0.77 },
    { from: 'changbaishan', to: 'klyuchevskoy', seconds: 16, offset: 0.35 },
    { from: 'elbrus', to: 'damavand', seconds: 10, offset: 0.5 },
    { from: 'etna', to: 'santorini', seconds: 10, offset: 0.68 },
    { from: 'erta_ale', to: 'longonot', seconds: 10, offset: 0.12 },
    { from: 'nyamuragira', to: 'longonot', seconds: 9, offset: 0.85 },
];

function siteVector([lat, lon]: [number, number]): Vector {
    const phi = (lat * Math.PI) / 180;
    const lambda = (lon * Math.PI) / 180;

    return [Math.cos(phi) * Math.sin(lambda), Math.sin(phi), Math.cos(phi) * Math.cos(lambda)];
}

/** Index of the drawn dot closest to a site, searching outward in 2° buckets. */
function dotNear([lat, lon]: [number, number]): number | null {
    const target = siteVector([lat, lon]);
    let best: number | null = null;
    let bestDistance = Infinity;
    const latCell = Math.floor(lat / GRID_CELL);
    const lonCell = Math.floor(lon / GRID_CELL);

    for (let reach = 0; reach <= 8 && best === null; reach += 1) {
        for (let dLat = -reach; dLat <= reach; dLat += 1) {
            for (let dLon = -reach; dLon <= reach; dLon += 1) {
                if (reach > 0 && Math.abs(dLat) !== reach && Math.abs(dLon) !== reach) continue;

                const bucket = GRID_BUCKETS.get(bucketKey(latCell + dLat, lonCell + dLon));

                if (!bucket) continue;

                for (const index of bucket) {
                    const distance = angle(target, GRID[index].vec);

                    if (distance < bestDistance) {
                        bestDistance = distance;
                        best = index;
                    }
                }
            }
        }
    }

    return best;
}

/**
 * Shortest chain of drawn dots from one site to another, as unit vectors. A* over the neighbour graph, so every
 * point the marker visits is a dot the globe already paints — that is what keeps it from reading as detached.
 */
function landRoute(from: [number, number], to: [number, number]): Vector[] {
    const start = dotNear(from);
    const goal = dotNear(to);

    if (start === null || goal === null) return [];

    const target = GRID[goal].vec;
    const cameFrom = new Int32Array(GRID.length).fill(-1);
    const cost = new Float64Array(GRID.length).fill(Infinity);
    const closed = new Uint8Array(GRID.length);
    const open: number[] = [start];

    cost[start] = 0;

    while (open.length > 0) {
        let bestAt = 0;

        for (let index = 1; index < open.length; index += 1) {
            const score = (node: number) => cost[node] + angle(GRID[node].vec, target);

            if (score(open[index]) < score(open[bestAt])) bestAt = index;
        }

        const node = open.splice(bestAt, 1)[0];

        if (node === goal) break;

        closed[node] = 1;

        for (const next of NEIGHBOURS[node]) {
            if (closed[next] === 1) continue;

            const nextCost = cost[node] + angle(GRID[node].vec, GRID[next].vec);

            if (nextCost >= cost[next]) continue;

            cost[next] = nextCost;
            cameFrom[next] = node;

            if (!open.includes(next)) open.push(next);
        }
    }

    if (cameFrom[goal] === -1 && goal !== start) return [];

    const chain: number[] = [];

    for (let node = goal; node !== -1; node = cameFrom[node]) {
        chain.push(node);

        if (node === start) break;
    }

    return chain.reverse().map((index) => GRID[index].vec);
}

const ROUTES = LEGS.map((leg) => ({
    points: landRoute(SITES[leg.from], SITES[leg.to]),
    seconds: leg.seconds,
    offset: leg.offset,
})).filter((route) => route.points.length > 1);

/**
 * The dot the leg is standing on right now. Whole indices only: the marker must never be painted between two grid
 * dots, or it stops reading as one of them and floats again.
 */
function routeSpot(route: (typeof ROUTES)[number], time: number): Vector {
    const phase = (time / route.seconds + route.offset) % 1;
    const eased = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
    const index = Math.round(eased * (route.points.length - 1));

    return route.points[index];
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

    // Live alerts: every dot rides a land route between two real hazard sites, hopping from one painted grid dot to
    // the next, so it is never seen between dots. Size tracks the grid dot radius for the same reason — a marker much
    // larger than the dots it rides reads as a floating blob, not as a lit cell of the globe.
    const dot = radius * 1.7;
    const core = light ? [185, 28, 28] : [248, 113, 113];
    const ring = light ? [255, 255, 255] : [69, 10, 10];

    ROUTES.forEach((alertRoute) => {
        const samples = alertRoute.points.map((point) => {
            const [x, y, depth] = project(...point, spin, scale);

            return { x, y, depth };
        });

        ctx.strokeStyle = rgba(core, 0.16);
        ctx.lineWidth = Math.max(0.5, size * 0.0009);
        ctx.beginPath();
        let drawing = false;

        samples.forEach((sample) => {
            if (sample.depth > 0.02) {
                if (drawing) ctx.lineTo(sample.x, sample.y);
                else ctx.moveTo(sample.x, sample.y);
            }
            drawing = sample.depth > 0.02;
        });

        ctx.stroke();

        // Both endpoints: the hazard sites the alert runs between.
        samples.forEach((site, index) => {
            if (index !== 0 && index !== samples.length - 1) return;
            if (site.depth <= 0.02) return;

            ctx.fillStyle = rgba(core, Math.min(1, site.depth) * 0.7);
            ctx.beginPath();
            ctx.arc(site.x, site.y, dot * 0.45, 0, Math.PI * 2);
            ctx.fill();
        });

        const [x, y, depth] = project(...routeSpot(alertRoute, time), spin, scale);

        if (depth <= 0.04) return;

        const fade = Math.min(1, (depth - 0.04) / 0.2);
        const pulse = 0.5 + 0.5 * Math.sin(time * 2.6 + alertRoute.offset * 6.28);
        const halo = dot * 2.2 * (1 + pulse * 0.4);
        const glow = ctx.createRadialGradient(x, y, 0, x, y, halo);
        glow.addColorStop(0, `rgba(${core.join(',')}, ${0.4 * fade})`);
        glow.addColorStop(0.5, `rgba(${core.join(',')}, ${0.14 * fade})`);
        glow.addColorStop(1, `rgba(${core.join(',')}, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, halo, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${ring.join(',')}, ${0.8 * fade})`;
        ctx.beginPath();
        ctx.arc(x, y, dot * 1.28, 0, Math.PI * 2);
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
