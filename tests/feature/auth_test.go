package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
	"app/tests"
)

func TestGuestsAreSentToTheLoginPage(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertRedirect("/login")
	client.Get("/peta").AssertRedirect("/login")
	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
}

func TestUsersSignInWithTheirPassword(t *testing.T) {
	client := tests.New(t)
	password, err := hash.Make(client.Context(), "rahasia-uji-123")
	if err != nil {
		t.Fatal(err)
	}

	user := models.User{
		Name:     "Petugas",
		Email:    "petugas@example.test",
		Role:     models.RoleUser,
		Password: password,
	}
	if err := model.Create(client.Context(), &user); err != nil {
		t.Fatal(err)
	}

	client.Post("/login", url.Values{
		"email":    {user.Email},
		"password": {"rahasia-uji-123"},
	}).AssertRedirect("/")

	client.Get("/").AssertOK().AssertInertia("Dashboard")
}

func TestRegularUsersHaveReadOnlyAccess(t *testing.T) {
	client := tests.New(t).ActingAs(&models.User{ID: 1, Name: "Petugas", Role: models.RoleUser})

	client.Get("/").AssertOK()
	client.Get("/pengguna").AssertForbidden()
	client.Post("/bmkg/sinkron", nil).AssertForbidden()
	client.Post("/prediksi/jalankan", nil).AssertForbidden()
}

func TestAdminsManageRegularUsers(t *testing.T) {
	client := tests.New(t).ActingAs(&models.User{ID: 1, Name: "Admin", Role: models.RoleAdmin})

	client.Get("/pengguna").AssertOK().AssertInertia("Pengguna/Index")
}
