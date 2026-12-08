package models

import "time"

type Province struct {
	ID              int64     `json:"id"`
	GeoID           string    `json:"geo_id" db:"geo_id"`
	BPSCode         string    `json:"bps_code" db:"bps_code"`
	PetabencanaCode string    `json:"petabencana_code" db:"petabencana_code"`
	Name            string    `json:"name"`
	Island          string    `json:"island"`
	Capital         string    `json:"capital"`
	Latitude        float64   `json:"latitude"`
	Longitude       float64   `json:"longitude"`
	Population      int64     `json:"population"`
	AreaKM2         float64   `json:"area_km2" db:"area_km2"`
	RiskIndex       int64     `json:"risk_index"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}
