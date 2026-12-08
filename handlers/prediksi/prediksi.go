package prediksi

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"
	"strconv"

	"app/models"
	"app/national"
	"app/services"
)

type Filters struct {
	Level  string `json:"level"`
	Hazard string `json:"hazard"`
}

func Index(r *web.Request) *web.Response {
	var filters Filters
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}

	query := model.Query[models.Prediction]().With("disaster_type", "province", "volcano", "solution")
	if filters.Level != "" {
		query = query.WhereEq("risk_level", filters.Level)
	}
	if filters.Hazard != "" {
		query = query.WhereEq("hazard", filters.Hazard)
	}

	predictions, err := query.OrderByDesc("risk_score").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	types, err := model.Query[models.DisasterType]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	counts, err := model.Query[models.Prediction]().OrderByDesc("risk_score").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	byLevel := map[string]int64{}
	for _, p := range counts {
		byLevel[p.RiskLevel]++
	}

	return inertia.Render("Prediksi/Index", inertia.Props{
		"predictions": predictions,
		"types":       types,
		"filters":     filters,
		"byLevel":     byLevel,
		"total":       len(counts),
	})
}

func Show(r *web.Request) *web.Response {
	id, err := r.PathInt("prediction")
	if err != nil {
		return web.Fail(err)
	}

	prediction, err := model.Query[models.Prediction]().
		With("disaster_type", "province", "volcano", "solution").
		Find(r, id)
	if err != nil {
		return web.Fail(err)
	}

	mapData := national.MapData{GeoJSONURL: "/geo/indonesia-38-provinces.geojson"}
	var routes []models.EvacuationRoute
	if prediction.Province != nil {
		mapData.Provinces = []models.Province{*prediction.Province}
	}
	mapData.Predictions = []models.Prediction{prediction}
	if prediction.VolcanoID != nil {
		routes, err = model.Query[models.EvacuationRoute]().
			With("to_shelter").WhereEq("volcano_id", *prediction.VolcanoID).Get(r)
		if err != nil {
			return web.Fail(err)
		}
		mapData.Routes = routes
		if prediction.Volcano != nil {
			mapData.Volcanoes = []models.Volcano{*prediction.Volcano}
			shelters, err := model.Query[models.Shelter]().
				WhereEq("volcano_id", *prediction.VolcanoID).Get(r)
			if err != nil {
				return web.Fail(err)
			}
			mapData.Shelters = shelters
		}
	}

	mitigations, err := model.Query[models.Mitigation]().
		WhereEq("province_id", prediction.ProvinceID).Limit(6).Get(r)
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

	related, err := model.Query[models.Prediction]().
		With("disaster_type", "province").
		WhereEq("hazard", prediction.Hazard).
		WhereNe("id", prediction.ID).
		OrderByDesc("risk_score").Limit(5).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Prediksi/Show", inertia.Props{
		"prediction":  prediction,
		"map":         mapData,
		"routes":      routes,
		"mitigations": mitigations,
		"related":     related,
	})
}

func Run(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.Operate()); err != nil {
		return web.Fail(err)
	}

	result, err := services.From(r).Risk.Refresh(r)
	if err != nil {
		inertia.Flash(r, "toast", "Gagal menghitung prediksi: "+err.Error())

		return web.Redirect("/prediksi")
	}

	inertia.Flash(r, "toast", "Prediksi diperbarui: "+itoa(result.Predictions)+" prediksi, "+itoa(result.Solutions)+" solusi, skor tertinggi "+strconv.FormatInt(result.TopScore, 10)+"/100.")

	return web.Redirect("/prediksi")
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}

	var digits [20]byte
	i := len(digits)
	for n > 0 {
		i--
		digits[i] = byte('0' + n%10)
		n /= 10
	}

	return string(digits[i:])
}
