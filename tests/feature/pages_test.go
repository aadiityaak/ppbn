package feature_test

import (
	"testing"

	"app/models"
	"app/tests"
)

func TestTheCommandCenterPagesRender(t *testing.T) {
	client := tests.New(t).ActingAs(&models.User{ID: 1, Name: "Petugas", Role: models.RoleUser})

	pages := map[string]string{
		"/":              "Dashboard",
		"/peta":          "Peta",
		"/prediksi":      "Prediksi/Index",
		"/bencana":       "Bencana/Index",
		"/gunung":        "Gunung/Index",
		"/mitigasi":      "Mitigasi/Index",
		"/kesiapsiagaan": "Kesiapsiagaan/Index",
		"/dampak":        "Dampak/Index",
		"/bmkg":          "BMKG/Index",
		"/laporan":       "Laporan/Index",
	}

	for path, component := range pages {
		t.Run(path, func(t *testing.T) {
			client.Get(path).AssertOK().AssertInertia(component)
		})
	}
}

func TestMissingDisasterRecordsReturnNotFound(t *testing.T) {
	client := tests.New(t).ActingAs(&models.User{ID: 1, Name: "Petugas", Role: models.RoleUser})

	client.Get("/prediksi/999999").AssertNotFound()
	client.Get("/gunung/999999").AssertNotFound()
}
