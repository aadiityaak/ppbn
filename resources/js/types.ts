export interface Province {
    id: number;
    name: string;
    island: string;
    capital: string;
    latitude: number;
    longitude: number;
    population: number;
    area_km2: number;
    risk_index: number;
}

export interface Volcano {
    id: number;
    province_id: number;
    name: string;
    latitude: number;
    longitude: number;
    elevation_m: number;
    status_level: number;
    status_label: string;
    volcano_type: string;
    last_eruption: string;
    krb_radius_km: number;
    population_at_risk: number;
    evacuation_capacity: number;
    description: string;
    monitoring_url: string;
    province?: Province;
}

export interface Shelter {
    id: number;
    province_id: number;
    volcano_id?: number | null;
    name: string;
    shelter_type: string;
    latitude: number;
    longitude: number;
    capacity: number;
    occupancy: number;
    address: string;
    facilities: string[];
    status: string;
    volcano?: Volcano;
}

export interface EvacuationRoute {
    id: number;
    volcano_id: number;
    to_shelter_id?: number | null;
    name: string;
    corridor: string;
    from_area: string;
    distance_km: number;
    estimated_minutes: number;
    difficulty: string;
    geometry: [number, number][];
    steps: string[];
    status: string;
    to_shelter?: Shelter;
    volcano?: Volcano;
}

export interface DisasterType {
    id: number;
    code: string;
    name: string;
    category: string;
    color: string;
    icon: string;
    description: string;
}

export interface Disaster {
    id: number;
    code: string;
    disaster_type_id: number;
    province_id: number;
    volcano_id?: number | null;
    title: string;
    location_name: string;
    description: string;
    latitude: number;
    longitude: number;
    severity: string;
    status: string;
    cycle: string;
    started_at: string;
    ended_at?: string | null;
    affected_population: number;
    displaced_population: number;
    casualties: number;
    injured: number;
    damage_estimate_idr: number;
    source: string;
    disaster_type?: DisasterType;
    province?: Province;
    volcano?: Volcano;
}

export interface CitizenReport {
    id: number;
    external_id: string;
    report_type: string;
    title: string;
    text: string;
    latitude: number;
    longitude: number;
    report_status: string;
    source: string;
    image_url?: string | null;
    reported_at: string;
    province?: Province;
}

export interface BMKGEvent {
    id: number;
    kind: string;
    external_id: string;
    magnitude: number;
    depth_km: number;
    latitude: number;
    longitude: number;
    region: string;
    tsunami_potential: string;
    felt: string;
    occurred_at: string;
}

export interface RiskFactor {
    label: string;
    value: string;
    points: number;
    max_points: number;
    detail: string;
}

export interface ResourceNeed {
    item: string;
    quantity: number;
    unit: string;
}

export interface Solution {
    id: number;
    prediction_id: number;
    summary: string;
    priority: string;
    immediate_actions: string[];
    short_term_actions: string[];
    resource_needs: ResourceNeed[];
    evacuation_advice: string;
    estimated_population: number;
    estimated_cost_idr: number;
    provider: string;
}

export interface Prediction {
    id: number;
    disaster_type_id: number;
    province_id: number;
    volcano_id?: number | null;
    title: string;
    hazard: string;
    risk_score: number;
    risk_level: string;
    confidence: number;
    window_hours: number;
    factors: RiskFactor[];
    narrative: string;
    model_version: string;
    analyzed_at: string;
    expires_at: string;
    disaster_type?: DisasterType;
    province?: Province;
    volcano?: Volcano;
    solution?: Solution;
}

export interface Mitigation {
    id: number;
    disaster_type_id?: number | null;
    province_id?: number | null;
    pillar: string;
    title: string;
    description: string;
    agency: string;
    budget_idr: number;
    progress: number;
    status: string;
    start_year: number;
    end_year: number;
    impact: string;
    disaster_type?: DisasterType;
    province?: Province;
}

export interface ReadinessItem {
    id: number;
    cycle: string;
    cluster: string;
    title: string;
    description: string;
    indicator: string;
    target_value: number;
    achieved_value: number;
    unit: string;
    status: string;
}

export interface ReadinessGroup {
    cycle: string;
    items: ReadinessItem[];
    progress: number;
}

export interface Summary {
    active_disasters: number;
    affected_population: number;
    displaced_population: number;
    casualties: number;
    shelters: number;
    shelter_capacity: number;
    shelter_occupancy: number;
    volcanoes_siaga: number;
    provinces: number;
    predictions: number;
    high_risk: number;
    reports_24h: number;
    readiness_pct: number;
    top_risk_score: number;
}

export interface MapData {
    provinces: Province[];
    disasters: Disaster[];
    volcanoes: Volcano[];
    shelters: Shelter[];
    routes: EvacuationRoute[];
    predictions: Prediction[];
    reports: CitizenReport[];
    geojson_url: string;
}

export type Role = 'user' | 'admin' | 'super_admin';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: Role;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface AuthProps {
    user: AuthUser | null;
    can: {
        operate: boolean;
        manage_users: boolean;
    };
}
