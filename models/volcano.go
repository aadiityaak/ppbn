package models

import "time"

type Volcano struct {
	ID                 int64     `json:"id"`
	ProvinceID         int64     `json:"province_id"`
	Name               string    `json:"name"`
	Latitude           float64   `json:"latitude"`
	Longitude          float64   `json:"longitude"`
	ElevationM         int64     `json:"elevation_m"`
	StatusLevel        int64     `json:"status_level"`
	StatusLabel        string    `json:"status_label"`
	VolcanoType        string    `json:"volcano_type" db:"volcano_type"`
	LastEruption       string    `json:"last_eruption"`
	KRBRadiusKM        float64   `json:"krb_radius_km" db:"krb_radius_km"`
	PopulationAtRisk   int64     `json:"population_at_risk"`
	EvacuationCapacity int64     `json:"evacuation_capacity"`
	Description        string    `json:"description"`
	MonitoringURL      string    `json:"monitoring_url"`
	CreatedAt          time.Time `json:"created_at"`
	UpdatedAt          time.Time `json:"updated_at"`

	Province *Province `json:"province,omitzero" model:"belongs_to"`
}

func VolcanoStatusLabel(level int64) string {
	switch level {
	case 4:
		return "AWAS"
	case 3:
		return "SIAGA"
	case 2:
		return "WASPADA"
	default:
		return "NORMAL"
	}
}
