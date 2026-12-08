package bencana

import (
	"strings"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

type Filters struct {
	Type   string `json:"type"`
	Cycle  string `json:"cycle"`
	Status string `json:"status"`
	Q      string `json:"q"`
}

func Index(r *web.Request) *web.Response {
	var filters Filters
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}

	all, err := model.Query[models.Disaster]().
		With("disaster_type", "province", "volcano").
		OrderByDesc("started_at").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	types, err := model.Query[models.DisasterType]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	filtered := make([]models.Disaster, 0, len(all))
	byType := map[string]int64{}
	for _, d := range all {
		code := ""
		if d.DisasterType != nil {
			code = d.DisasterType.Code
			byType[code]++
		}

		if filters.Type != "" && code != filters.Type {
			continue
		}
		if filters.Cycle != "" && d.Cycle != filters.Cycle {
			continue
		}
		if filters.Status != "" && d.Status != filters.Status {
			continue
		}
		if filters.Q != "" {
			needle := strings.ToLower(filters.Q)
			if !strings.Contains(strings.ToLower(d.Title), needle) &&
				!strings.Contains(strings.ToLower(d.Description), needle) {
				continue
			}
		}

		filtered = append(filtered, d)
	}

	return inertia.Render("Bencana/Index", inertia.Props{
		"disasters": filtered,
		"types":     types,
		"byType":    byType,
		"filters":   filters,
		"total":     len(all),
	})
}
