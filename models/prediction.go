package models

import (
	"time"

	"go.laravel.com/db"
)

type RiskFactor struct {
	Label     string `json:"label"`
	Value     string `json:"value"`
	Points    int64  `json:"points"`
	MaxPoints int64  `json:"max_points"`
	Detail    string `json:"detail"`
}

type Prediction struct {
	ID             int64                 `json:"id"`
	DisasterTypeID int64                 `json:"disaster_type_id"`
	ProvinceID     int64                 `json:"province_id"`
	VolcanoID      *int64                `json:"volcano_id"`
	Title          string                `json:"title"`
	Hazard         string                `json:"hazard"`
	RiskScore      int64                 `json:"risk_score"`
	RiskLevel      string                `json:"risk_level"`
	Confidence     int64                 `json:"confidence"`
	WindowHours    int64                 `json:"window_hours"`
	Factors        db.JSON[[]RiskFactor] `json:"factors"`
	Narrative      string                `json:"narrative"`
	ModelVersion   string                `json:"model_version"`
	AnalyzedAt     time.Time             `json:"analyzed_at"`
	ExpiresAt      time.Time             `json:"expires_at"`
	CreatedAt      time.Time             `json:"created_at"`
	UpdatedAt      time.Time             `json:"updated_at"`

	DisasterType *DisasterType `json:"disaster_type,omitzero" model:"belongs_to"`
	Province     *Province     `json:"province,omitzero" model:"belongs_to"`
	Volcano      *Volcano      `json:"volcano,omitzero" model:"belongs_to"`
	Solution     *Solution     `json:"solution,omitzero" model:"has_one"`
}

func RiskLevelFor(score int64) string {
	switch {
	case score >= 80:
		return "ekstrem"
	case score >= 60:
		return "tinggi"
	case score >= 35:
		return "sedang"
	default:
		return "rendah"
	}
}
