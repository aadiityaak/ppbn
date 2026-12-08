package models

import "time"

type DisasterType struct {
	ID             int64     `json:"id"`
	Code           string    `json:"code"`
	Name           string    `json:"name"`
	Category       string    `json:"category"`
	Color          string    `json:"color"`
	Icon           string    `json:"icon"`
	Description    string    `json:"description"`
	PetabencanaKey *string   `json:"petabencana_key"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}
