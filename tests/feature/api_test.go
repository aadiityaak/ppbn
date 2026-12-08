package feature_test

import (
	"testing"

	laravel "go.laravel.com"

	"app/models"
	"app/tests"
)

func TestTheAPIReportsLaravelsVersion(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/version").AssertOK().AssertJSON(map[string]string{"laravel": laravel.Version})
	client.GetJSON("/api/peta").AssertUnauthorized()

	client = client.ActingAs(&models.User{ID: 1, Name: "Petugas", Role: models.RoleUser})
	client.GetJSON("/api/peta").AssertOK()
}
