package models

import (
	"strconv"
	"time"

	"go.laravel.com/db"
)

func (e BMKGEvent) NaturalKey() string {
	return e.OccurredAt.UTC().Format(time.RFC3339) + "|" +
		strconv.FormatFloat(e.Latitude, 'f', 3, 64) + "|" +
		strconv.FormatFloat(e.Longitude, 'f', 3, 64) + "|" +
		strconv.FormatFloat(e.Magnitude, 'f', 1, 64)
}

type BMKGEvent struct {
	ID               int64                   `json:"id"`
	Kind             string                  `json:"kind"`
	ExternalID       string                  `json:"external_id"`
	Magnitude        float64                 `json:"magnitude"`
	DepthKM          float64                 `json:"depth_km" db:"depth_km"`
	Latitude         float64                 `json:"latitude"`
	Longitude        float64                 `json:"longitude"`
	Region           string                  `json:"region"`
	TsunamiPotential string                  `json:"tsunami_potential"`
	Felt             string                  `json:"felt"`
	OccurredAt       time.Time               `json:"occurred_at"`
	Raw              db.JSON[map[string]any] `json:"raw"`
	FetchedAt        time.Time               `json:"fetched_at"`
	CreatedAt        time.Time               `json:"created_at"`
	UpdatedAt        time.Time               `json:"updated_at"`
}
