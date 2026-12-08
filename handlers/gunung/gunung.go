package gunung

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/national"
)

func Index(r *web.Request) *web.Response {
	volcanoes, err := model.Query[models.Volcano]().
		With("province").OrderByDesc("status_level").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	byStatus := map[int64]int64{}
	for _, v := range volcanoes {
		byStatus[v.StatusLevel]++
	}

	return inertia.Render("Gunung/Index", inertia.Props{
		"volcanoes": volcanoes,
		"byStatus":  byStatus,
	})
}

func Show(r *web.Request) *web.Response {
	id, err := r.PathInt("volcano")
	if err != nil {
		return web.Fail(err)
	}

	volcano, err := model.Query[models.Volcano]().With("province").Find(r, id)
	if err != nil {
		return web.Fail(err)
	}

	routes, err := model.Query[models.EvacuationRoute]().
		With("to_shelter").WhereEq("volcano_id", volcano.ID).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	shelters, err := model.Query[models.Shelter]().
		WhereEq("volcano_id", volcano.ID).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	predictions, err := model.Query[models.Prediction]().
		With("solution").WhereEq("volcano_id", volcano.ID).
		OrderByDesc("risk_score").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	disasters, err := model.Query[models.Disaster]().
		With("disaster_type").WhereEq("volcano_id", volcano.ID).
		OrderByDesc("started_at").Limit(10).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	mitigations, err := model.Query[models.Mitigation]().
		WhereEq("province_id", volcano.ProvinceID).Limit(6).Get(r)
	if err != nil {
		return web.Fail(err)
	}
	if len(mitigations) < 6 {
		national, err := model.Query[models.Mitigation]().
			WhereNull("province_id").Limit(6 - len(mitigations)).Get(r)
		if err != nil {
			return web.Fail(err)
		}
		mitigations = append(mitigations, national...)
	}

	mapData := national.MapData{
		GeoJSONURL:  "/geo/indonesia-38-provinces.geojson",
		Volcanoes:   []models.Volcano{volcano},
		Routes:      routes,
		Shelters:    shelters,
		Predictions: predictions,
		Disasters:   disasters,
	}
	if volcano.Province != nil {
		mapData.Provinces = []models.Province{*volcano.Province}
	}

	return inertia.Render("Gunung/Show", inertia.Props{
		"volcano":     volcano,
		"map":         mapData,
		"routes":      routes,
		"shelters":    shelters,
		"predictions": predictions,
		"disasters":   disasters,
		"mitigations": mitigations,
	})
}
