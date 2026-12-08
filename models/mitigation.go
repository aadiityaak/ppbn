package models

import "time"

type Mitigation struct {
	ID             int64     `json:"id"`
	DisasterTypeID *int64    `json:"disaster_type_id"`
	ProvinceID     *int64    `json:"province_id"`
	Pillar         string    `json:"pillar"`
	Title          string    `json:"title"`
	Description    string    `json:"description"`
	Agency         string    `json:"agency"`
	BudgetIDR      int64     `json:"budget_idr"`
	Progress       int64     `json:"progress"`
	Status         string    `json:"status"`
	StartYear      int64     `json:"start_year"`
	EndYear        int64     `json:"end_year"`
	Impact         string    `json:"impact"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`

	DisasterType *DisasterType `json:"disaster_type,omitzero" model:"belongs_to"`
	Province     *Province     `json:"province,omitzero" model:"belongs_to"`
}
