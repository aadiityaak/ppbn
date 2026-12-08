package models

import "time"

type Disaster struct {
	ID                  int64      `json:"id"`
	Code                string     `json:"code"`
	DisasterTypeID      int64      `json:"disaster_type_id"`
	ProvinceID          int64      `json:"province_id"`
	VolcanoID           *int64     `json:"volcano_id"`
	Title               string     `json:"title"`
	LocationName        string     `json:"location_name"`
	Description         string     `json:"description"`
	Latitude            float64    `json:"latitude"`
	Longitude           float64    `json:"longitude"`
	Severity            string     `json:"severity"`
	Status              string     `json:"status"`
	Cycle               string     `json:"cycle"`
	StartedAt           time.Time  `json:"started_at"`
	EndedAt             *time.Time `json:"ended_at"`
	AffectedPopulation  int64      `json:"affected_population"`
	DisplacedPopulation int64      `json:"displaced_population"`
	Casualties          int64      `json:"casualties"`
	Injured             int64      `json:"injured"`
	DamageEstimateIDR   int64      `json:"damage_estimate_idr"`
	Source              string     `json:"source"`
	ExternalID          *string    `json:"external_id"`
	CreatedAt           time.Time  `json:"created_at"`
	UpdatedAt           time.Time  `json:"updated_at"`

	DisasterType *DisasterType `json:"disaster_type,omitzero" model:"belongs_to"`
	Province     *Province     `json:"province,omitzero" model:"belongs_to"`
	Volcano      *Volcano      `json:"volcano,omitzero" model:"belongs_to"`
}
