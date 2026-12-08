package models

import (
	"time"

	"go.laravel.com/db"
)

type Shelter struct {
	ID          int64             `json:"id"`
	ProvinceID  int64             `json:"province_id"`
	VolcanoID   *int64            `json:"volcano_id"`
	Name        string            `json:"name"`
	ShelterType string            `json:"shelter_type"`
	Latitude    float64           `json:"latitude"`
	Longitude   float64           `json:"longitude"`
	Capacity    int64             `json:"capacity"`
	Occupancy   int64             `json:"occupancy"`
	Address     string            `json:"address"`
	Facilities  db.JSON[[]string] `json:"facilities"`
	Status      string            `json:"status"`
	CreatedAt   time.Time         `json:"created_at"`
	UpdatedAt   time.Time         `json:"updated_at"`

	Province *Province `json:"province,omitzero" model:"belongs_to"`
	Volcano  *Volcano  `json:"volcano,omitzero" model:"belongs_to"`
}
