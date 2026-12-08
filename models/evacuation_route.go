package models

import (
	"time"

	"go.laravel.com/db"
)

type EvacuationRoute struct {
	ID               int64                 `json:"id"`
	VolcanoID        int64                 `json:"volcano_id"`
	ToShelterID      *int64                `json:"to_shelter_id"`
	Name             string                `json:"name"`
	Corridor         string                `json:"corridor"`
	FromArea         string                `json:"from_area"`
	DistanceKM       float64               `json:"distance_km" db:"distance_km"`
	EstimatedMinutes int64                 `json:"estimated_minutes"`
	Difficulty       string                `json:"difficulty"`
	Geometry         db.JSON[[][2]float64] `json:"geometry"`
	Steps            db.JSON[[]string]     `json:"steps"`
	Status           string                `json:"status"`
	CreatedAt        time.Time             `json:"created_at"`
	UpdatedAt        time.Time             `json:"updated_at"`

	Volcano   *Volcano `json:"volcano,omitzero" model:"belongs_to"`
	ToShelter *Shelter `json:"to_shelter,omitzero" model:"belongs_to"`
}
