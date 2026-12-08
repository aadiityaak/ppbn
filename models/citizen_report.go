package models

import (
	"time"

	"go.laravel.com/db"
)

type CitizenReport struct {
	ID           int64                   `json:"id"`
	ExternalID   string                  `json:"external_id"`
	ReportType   string                  `json:"report_type"`
	Title        string                  `json:"title"`
	Text         string                  `json:"text"`
	Latitude     float64                 `json:"latitude"`
	Longitude    float64                 `json:"longitude"`
	ReportStatus string                  `json:"report_status"`
	Source       string                  `json:"source"`
	ImageURL     *string                 `json:"image_url"`
	ProvinceID   *int64                  `json:"province_id"`
	ReportedAt   time.Time               `json:"reported_at"`
	Raw          db.JSON[map[string]any] `json:"raw"`
	SyncedAt     time.Time               `json:"synced_at"`
	CreatedAt    time.Time               `json:"created_at"`
	UpdatedAt    time.Time               `json:"updated_at"`

	Province *Province `json:"province,omitzero" model:"belongs_to"`
}
