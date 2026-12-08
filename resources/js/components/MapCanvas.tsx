import type { Feature, FeatureCollection, Geometry } from 'geojson';
import L, { type Layer, type PathOptions } from 'leaflet';
import { useEffect, useMemo, useState } from 'react';
import {
    Circle,
    CircleMarker,
    GeoJSON,
    MapContainer,
    Marker,
    Polyline,
    Popup,
    TileLayer,
    Tooltip,
    useMap,
} from 'react-leaflet';

import { formatNumber, timeAgo } from '../lib/format';
import { useTheme } from '../lib/theme';
import type { MapData } from '../types';

interface ProvinceProperties {
    PROVINSI?: string;
}

function isFeatureCollection(value: unknown): value is FeatureCollection<Geometry, ProvinceProperties> {
    return (
        typeof value === 'object' &&
        value !== null &&
        'type' in value &&
        value.type === 'FeatureCollection' &&
        'features' in value &&
        Array.isArray(value.features)
    );
}

type LayerKey = 'provinces' | 'volcanoes' | 'disasters' | 'predictions' | 'shelters' | 'routes' | 'reports';

const layerLabels: Record<LayerKey, string> = {
    provinces: 'Indeks risiko provinsi',
    volcanoes: 'Gunung api',
    disasters: 'Kejadian bencana',
    predictions: 'Prediksi risiko',
    shelters: 'Pengungsian',
    routes: 'Jalur evakuasi',
    reports: 'Laporan warga',
};

const defaults: Record<LayerKey, boolean> = {
    provinces: true,
    volcanoes: true,
    disasters: true,
    predictions: true,
    shelters: true,
    routes: true,
    reports: false,
};

const riskColor = (index: number) => {
    if (index >= 80) return '#fb5a6a';
    if (index >= 70) return '#ff8a3d';
    if (index >= 60) return '#fcd34d';
    if (index >= 50) return '#38bdf8';
    return '#34d399';
};

const statusColor = (status: string) => {
    switch (status) {
        case 'tanggap':
            return '#fb5a6a';
        case 'siaga':
            return '#ff8a3d';
        case 'waspada':
            return '#fcd34d';
        default:
            return '#8da2bb';
    }
};

const volcanoColor = (level: number) =>
    ['#34d399', '#fcd34d', '#ff8a3d', '#fb5a6a'][Math.min(3, Math.max(0, level - 1))];

function volcanoIcon(level: number) {
    const color = volcanoColor(level);

    return L.divIcon({
        className: 'map-marker',
        html: `<svg width="20" height="20" viewBox="0 0 24 24" style="filter:drop-shadow(0 1px 3px rgba(0,0,0,.35))"><path d="M12 3 22 21H2Z" fill="${color}" fill-opacity=".92" stroke="var(--color-panel)" stroke-width="1.4"/><path d="M12 9.5 16 17H8Z" fill="var(--color-panel)" fill-opacity=".35"/></svg>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
    });
}

function shelterIcon() {
    return L.divIcon({
        className: 'map-marker',
        html: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="1.8" style="filter:drop-shadow(0 1px 3px rgba(0,0,0,.8))"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
}

function Focus({ center, zoom }: { center?: [number, number]; zoom?: number }) {
    const map = useMap();

    useEffect(() => {
        if (center) {
            map.setView(center, zoom ?? 5, { animate: true });

            return;
        }

        map.fitBounds(
            [
                [-11.2, 94.4],
                [6.8, 141.2],
            ],
            { padding: [18, 18] },
        );
    }, [center?.[0], center?.[1], zoom, map]);

    useEffect(() => {
        const timer = window.setTimeout(() => map.invalidateSize(), 250);

        return () => window.clearTimeout(timer);
    }, [map]);

    return null;
}

export default function MapCanvas({
    data,
    height = 560,
    focus,
    zoom,
    minimal = false,
    className = '',
}: {
    data: MapData;
    height?: number;
    focus?: [number, number];
    zoom?: number;
    minimal?: boolean;
    className?: string;
}) {
    const theme = useTheme();
    const [geo, setGeo] = useState<FeatureCollection<Geometry, ProvinceProperties> | null>(null);
    const [layers, setLayers] = useState<Record<LayerKey, boolean>>(() =>
        minimal ? { ...defaults, reports: false, shelters: true, routes: true } : defaults,
    );

    useEffect(() => {
        let cancelled = false;
        fetch(data.geojson_url)
            .then(async (response) => {
                const json: unknown = await response.json();
                if (!cancelled && isFeatureCollection(json)) {
                    setGeo(json);
                }
            })
            .catch(() => setGeo(null));

        return () => {
            cancelled = true;
        };
    }, [data.geojson_url]);

    const riskByName = useMemo(() => {
        const map = new Map<string, number>();
        data.provinces.forEach((province) => map.set(province.name, province.risk_index));

        return map;
    }, [data.provinces]);

    const provinceStyle = (feature?: Feature<Geometry, ProvinceProperties>): PathOptions => {
        const risk = riskByName.get(feature?.properties.PROVINSI ?? '') ?? 40;

        const baseOpacity = focus ? 0 : 0.3;
        const riskOpacity = focus ? 0 : Math.min(0.3, risk / 350);

        return {
            color: theme === 'light' ? (focus ? '#7f95aa' : '#9fb3c8') : focus ? '#33506f' : '#22344a',
            weight: focus ? 1 : 0.7,
            fillColor: riskColor(risk),
            fillOpacity: baseOpacity + riskOpacity,
        };
    };

    const toggle = (key: LayerKey) => setLayers((current) => ({ ...current, [key]: !current[key] }));

    const activePredictions = data.predictions.filter((p) => p.risk_score >= 55 && p.volcano);

    return (
        <div className={`relative overflow-hidden rounded-xl border border-line ${className}`} style={{ height }}>
            <MapContainer
                center={[-2.3, 118]}
                zoom={5}
                minZoom={4}
                maxZoom={13}
                scrollWheelZoom
                style={{ height: '100%', width: '100%' }}
                attributionControl
            >
                <TileLayer
                    key={`base-${theme}`}
                    url={`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${theme === 'light' ? 'Light' : 'Dark'}_Gray_Base/MapServer/tile/{z}/{y}/{x}`}
                    attribution="Tiles &copy; Esri — Esri, DeLorme, NAVTEQ"
                />
                <TileLayer
                    key={`labels-${theme}`}
                    url={`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${theme === 'light' ? 'Light' : 'Dark'}_Gray_Reference/MapServer/tile/{z}/{y}/{x}`}
                    attribution=""
                />

                <Focus center={focus} zoom={zoom} />

                {layers.provinces && geo && (
                    <GeoJSON
                        key={theme}
                        data={geo}
                        style={provinceStyle}
                        onEachFeature={(feature, layer: Layer) => {
                            const name = feature.properties.PROVINSI ?? 'Provinsi';
                            const risk = riskByName.get(name);
                            layer.bindTooltip(`${name}${risk !== undefined ? ` · indeks ${risk}/100` : ''}`, {
                                sticky: true,
                            });
                        }}
                    />
                )}

                {focus &&
                    layers.volcanoes &&
                    data.volcanoes.map(
                        (volcano) =>
                            volcano.krb_radius_km > 0 && (
                                <Circle
                                    key={`krb-${volcano.id}`}
                                    center={[volcano.latitude, volcano.longitude]}
                                    radius={volcano.krb_radius_km * 1000}
                                    pathOptions={{
                                        color: '#ff8a3d',
                                        weight: 1,
                                        dashArray: '5 6',
                                        fillColor: '#ff8a3d',
                                        fillOpacity: 0.05,
                                    }}
                                >
                                    <Tooltip sticky>
                                        KRB {volcano.name} · radius {volcano.krb_radius_km} km
                                    </Tooltip>
                                </Circle>
                            ),
                    )}

                {layers.routes &&
                    data.routes.map((route) =>
                        route.geometry && route.geometry.length > 1 ? (
                            <Polyline
                                key={`route-${route.id}`}
                                positions={route.geometry}
                                pathOptions={{ color: '#ff8a3d', weight: 2, opacity: 0.85, dashArray: '6 5' }}
                            >
                                <Tooltip sticky>
                                    {route.name} · {route.distance_km} km · ±{route.estimated_minutes} menit
                                </Tooltip>
                            </Polyline>
                        ) : null,
                    )}

                {layers.shelters &&
                    data.shelters.map((shelter) => (
                        <Marker
                            key={`shelter-${shelter.id}`}
                            position={[shelter.latitude, shelter.longitude]}
                            icon={shelterIcon()}
                        >
                            <Popup>
                                <p className="text-[11px] font-semibold text-ice">{shelter.name}</p>
                                <p className="mt-0.5 text-[10px] text-slate-400">{shelter.address}</p>
                                <p className="mt-1 text-[10px] text-slate-300">
                                    Kapasitas {formatNumber(shelter.capacity)} · terisi{' '}
                                    {formatNumber(shelter.occupancy)}
                                </p>
                            </Popup>
                        </Marker>
                    ))}

                {layers.predictions &&
                    activePredictions.map((prediction) => {
                        if (!prediction.volcano) {
                            return null;
                        }

                        return (
                            <CircleMarker
                                key={`prediction-${prediction.id}`}
                                center={[prediction.volcano.latitude, prediction.volcano.longitude]}
                                radius={8 + prediction.risk_score / 8}
                                pathOptions={{
                                    color: riskColor(prediction.risk_score),
                                    weight: 1.2,
                                    dashArray: '3 3',
                                    fillColor: riskColor(prediction.risk_score),
                                    fillOpacity: 0.12,
                                }}
                            >
                                <Popup>
                                    <p className="text-[11px] font-semibold text-ice">{prediction.title}</p>
                                    <p className="mt-0.5 text-[10px] text-slate-400">
                                        Skor {prediction.risk_score}/100 · keyakinan {prediction.confidence}%
                                    </p>
                                    <a
                                        href={`/prediksi/${prediction.id}`}
                                        className="mt-1.5 inline-block text-[10px] font-medium text-orange-300"
                                    >
                                        Buka analisis →
                                    </a>
                                </Popup>
                            </CircleMarker>
                        );
                    })}

                {layers.disasters &&
                    data.disasters.map((disaster) => (
                        <CircleMarker
                            key={`disaster-${disaster.id}`}
                            center={[disaster.latitude, disaster.longitude]}
                            radius={disaster.status === 'tanggap' ? 8 : 6}
                            pathOptions={{
                                color: statusColor(disaster.status),
                                weight: 1.4,
                                fillColor: statusColor(disaster.status),
                                fillOpacity: 0.45,
                            }}
                        >
                            <Popup>
                                <p className="text-[11px] font-semibold text-ice">{disaster.title}</p>
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                    {disaster.disaster_type?.name} · {disaster.province?.name}
                                </p>
                                <p className="mt-1 text-[10px] text-slate-300">
                                    Status {disaster.status} · {formatNumber(disaster.affected_population)} jiwa
                                    terdampak
                                </p>
                            </Popup>
                        </CircleMarker>
                    ))}

                {layers.volcanoes &&
                    data.volcanoes.map((volcano) => (
                        <Marker
                            key={`volcano-${volcano.id}`}
                            position={[volcano.latitude, volcano.longitude]}
                            icon={volcanoIcon(volcano.status_level)}
                        >
                            <Popup>
                                <p className="text-[11px] font-semibold text-ice">
                                    {volcano.name} · {volcano.status_label}
                                </p>
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                    {volcano.volcano_type} · {volcano.province?.name}
                                </p>
                                <p className="mt-1 text-[10px] text-slate-300">
                                    {formatNumber(volcano.population_at_risk)} jiwa dalam KRB · radius{' '}
                                    {volcano.krb_radius_km} km
                                </p>
                                <a
                                    href={`/gunung/${volcano.id}`}
                                    className="mt-1.5 inline-block text-[10px] font-medium text-orange-300"
                                >
                                    Buka profil gunung →
                                </a>
                            </Popup>
                        </Marker>
                    ))}

                {layers.reports &&
                    data.reports.map((report) => (
                        <CircleMarker
                            key={`report-${report.id}`}
                            center={[report.latitude, report.longitude]}
                            radius={4}
                            pathOptions={{ color: '#38bdf8', weight: 1, fillColor: '#38bdf8', fillOpacity: 0.5 }}
                        >
                            <Popup>
                                <p className="text-[11px] font-semibold text-ice">{report.title}</p>
                                <p className="mt-0.5 text-[10px] text-slate-400">
                                    {report.report_type} · {timeAgo(report.reported_at)}
                                </p>
                                <p className="mt-1 line-clamp-3 text-[10px] text-slate-300">{report.text}</p>
                            </Popup>
                        </CircleMarker>
                    ))}
            </MapContainer>

            <div className="pointer-events-none absolute inset-0 z-[500]">
                <div className="pointer-events-auto absolute top-3 right-3 w-[188px] rounded-lg border border-line bg-abyss/90 p-2.5 backdrop-blur">
                    <p className="eyebrow pb-1.5">Lapisan peta</p>
                    <ul className="space-y-0.5">
                        {(Object.keys(layerLabels) as LayerKey[]).map((key) => (
                            <li key={key}>
                                <button
                                    type="button"
                                    onClick={() => toggle(key)}
                                    className="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-[10px] text-mist hover:bg-white/[0.04] hover:text-ice"
                                >
                                    <span
                                        className={`flex h-3 w-3 items-center justify-center rounded-[3px] border ${
                                            layers[key] ? 'border-ember bg-ember/80' : 'border-line bg-transparent'
                                        }`}
                                    >
                                        {layers[key] && (
                                            <svg
                                                viewBox="0 0 10 10"
                                                className="h-2 w-2 text-abyss"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                            >
                                                <path d="m2 5 2 2 4-4" />
                                            </svg>
                                        )}
                                    </span>
                                    {layerLabels[key]}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="pointer-events-auto absolute bottom-6 left-3 rounded-lg border border-line bg-abyss/90 px-3 py-2 backdrop-blur">
                    <p className="eyebrow pb-1">Indeks risiko</p>
                    <div className="flex items-center gap-2 text-[9px] text-mist">
                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-sm bg-safe" /> &lt;50
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-sm bg-signal" /> 50
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-sm bg-amber-300" /> 60
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-sm bg-ember" /> 70
                        </span>
                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-sm bg-alert" /> 80+
                        </span>
                    </div>
                </div>

                {!geo && (
                    <div className="absolute inset-0 flex items-center justify-center bg-abyss/50">
                        <p className="rounded border border-line bg-panel px-3 py-2 text-[11px] text-mist">
                            Memuat batas wilayah…
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
