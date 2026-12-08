package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	appauth "app/handlers/auth"
	"app/handlers/bencana"
	"app/handlers/bmkg"
	"app/handlers/dampak"
	"app/handlers/dashboard"
	"app/handlers/gunung"
	"app/handlers/kesiapsiagaan"
	"app/handlers/laporan"
	"app/handlers/mitigasi"
	"app/handlers/pengguna"
	"app/handlers/peta"
	"app/handlers/prediksi"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", appauth.Create).Name("login")
		route.Post("/login", appauth.Store)
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Get("/", dashboard.Show).Name("dashboard")
		route.Post("/logout", appauth.Destroy)

		route.Get("/peta", peta.Show)
		route.Get("/api/peta", peta.Data)

		route.Get("/prediksi", prediksi.Index)
		route.Post("/prediksi/jalankan", prediksi.Run)
		route.Get("/prediksi/{prediction}", prediksi.Show)

		route.Get("/bencana", bencana.Index)

		route.Get("/gunung", gunung.Index)
		route.Get("/gunung/{volcano}", gunung.Show)

		route.Get("/mitigasi", mitigasi.Index)
		route.Get("/kesiapsiagaan", kesiapsiagaan.Index)
		route.Get("/dampak", dampak.Index)

		route.Get("/bmkg", bmkg.Index)
		route.Post("/bmkg/sinkron", bmkg.Sync)

		route.Get("/laporan", laporan.Index)
		route.Post("/laporan/sinkron", laporan.Sync)

		route.Get("/pengguna", pengguna.Index)
		route.Post("/pengguna", pengguna.Store)
		route.Patch("/pengguna/{user}", pengguna.Update)
		route.Delete("/pengguna/{user}", pengguna.Destroy)
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
