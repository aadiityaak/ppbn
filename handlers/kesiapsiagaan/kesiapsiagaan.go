package kesiapsiagaan

import (
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/national"
)

func Index(r *web.Request) *web.Response {
	groups, err := national.LoadReadiness(r)
	if err != nil {
		return web.Fail(err)
	}

	var overall int64
	for _, group := range groups {
		overall += group.Progress
	}
	if len(groups) > 0 {
		overall /= int64(len(groups))
	}

	return inertia.Render("Kesiapsiagaan/Index", inertia.Props{
		"groups":  groups,
		"overall": overall,
	})
}
