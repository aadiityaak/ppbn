package models

import "time"

type ReadinessItem struct {
	ID            int64     `json:"id"`
	Cycle         string    `json:"cycle"`
	Cluster       string    `json:"cluster"`
	Title         string    `json:"title"`
	Description   string    `json:"description"`
	Indicator     string    `json:"indicator"`
	TargetValue   int64     `json:"target_value"`
	AchievedValue int64     `json:"achieved_value"`
	Unit          string    `json:"unit"`
	ProvinceID    *int64    `json:"province_id"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`

	Province *Province `json:"province,omitzero" model:"belongs_to"`
}
