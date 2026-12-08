package dashboard

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/national"
)

var statuses = []string{"waspada", "siaga", "tanggap"}

func Show(r *web.Request) *web.Response {
	summary, err := national.LoadSummary(r)
	if err != nil {
		return web.Fail(err)
	}

	readiness, err := national.LoadReadiness(r)
	if err != nil {
		return web.Fail(err)
	}

	predictions, err := model.Query[models.Prediction]().
		With("disaster_type", "province", "volcano", "solution").
		OrderByDesc("risk_score").Limit(5).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	disasters, err := model.Query[models.Disaster]().
		With("disaster_type", "province", "volcano").
		WhereIn("status", statuses).
		OrderByDesc("started_at").Limit(6).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	volcanoes, err := model.Query[models.Volcano]().
		With("province").WhereGt("status_level", 2).
		OrderByDesc("status_level").Limit(6).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	events, err := model.Query[models.BMKGEvent]().
		OrderByDesc("occurred_at").Limit(20).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	seen := make(map[string]bool, len(events))
	quakes := make([]models.BMKGEvent, 0, 5)
	for _, event := range events {
		key := event.NaturalKey()
		if seen[key] {
			continue
		}
		seen[key] = true
		quakes = append(quakes, event)
		if len(quakes) == 5 {
			break
		}
	}

	reports, err := model.Query[models.CitizenReport]().
		OrderByDesc("reported_at").Limit(5).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	provinces, err := model.Query[models.Province]().
		OrderByDesc("risk_index").Limit(8).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	mapData, err := national.LoadMapData(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Dashboard", inertia.Props{
		"summary":     summary,
		"readiness":   readiness,
		"predictions": predictions,
		"disasters":   disasters,
		"volcanoes":   volcanoes,
		"quakes":      quakes,
		"reports":     reports,
		"provinces":   provinces,
		"map":         mapData,
	})
}
