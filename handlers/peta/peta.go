package peta

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/national"
)

func Show(r *web.Request) *web.Response {
	data, err := national.LoadMapData(r)
	if err != nil {
		return web.Fail(err)
	}

	summary, err := national.LoadSummary(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Peta", inertia.Props{
		"map":     data,
		"summary": summary,
	})
}

func Data(r *web.Request) *web.Response {
	data, err := national.LoadMapData(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(data)
}
