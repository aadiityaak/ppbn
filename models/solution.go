package models

import (
	"time"

	"go.laravel.com/db"
)

type ResourceNeed struct {
	Item     string `json:"item"`
	Quantity int64  `json:"quantity"`
	Unit     string `json:"unit"`
}

type Solution struct {
	ID                  int64                   `json:"id"`
	PredictionID        int64                   `json:"prediction_id"`
	Summary             string                  `json:"summary"`
	Priority            string                  `json:"priority"`
	ImmediateActions    db.JSON[[]string]       `json:"immediate_actions"`
	ShortTermActions    db.JSON[[]string]       `json:"short_term_actions"`
	ResourceNeeds       db.JSON[[]ResourceNeed] `json:"resource_needs"`
	EvacuationAdvice    string                  `json:"evacuation_advice"`
	EstimatedPopulation int64                   `json:"estimated_population"`
	EstimatedCostIDR    int64                   `json:"estimated_cost_idr"`
	Provider            string                  `json:"provider"`
	CreatedAt           time.Time               `json:"created_at"`
	UpdatedAt           time.Time               `json:"updated_at"`

	Prediction *Prediction `json:"prediction,omitzero" model:"belongs_to"`
}
