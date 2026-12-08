package mitigasi

import (
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Index(r *web.Request) *web.Response {
	items, err := model.Query[models.Mitigation]().
		With("province", "disaster_type").
		OrderByDesc("budget_idr").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	byPillar := map[string]int64{}
	var budget int64
	var progress int64
	for _, item := range items {
		byPillar[item.Pillar]++
		budget += item.BudgetIDR
		progress += item.Progress
	}
	if len(items) > 0 {
		progress /= int64(len(items))
	}

	return inertia.Render("Mitigasi/Index", inertia.Props{
		"items":    items,
		"byPillar": byPillar,
		"budget":   budget,
		"progress": progress,
	})
}
