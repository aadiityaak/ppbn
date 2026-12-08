package laporan

import (
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/services"
)

type Filters struct {
	Type string `json:"type"`
	Q    string `json:"q"`
}

func Index(r *web.Request) *web.Response {
	var filters Filters
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}

	all, err := model.Query[models.CitizenReport]().
		With("province").OrderByDesc("reported_at").Limit(300).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	byType := map[string]int64{}
	filtered := make([]models.CitizenReport, 0, len(all))
	for _, report := range all {
		byType[report.ReportType]++
		if filters.Type != "" && report.ReportType != filters.Type {
			continue
		}
		if filters.Q != "" {
			needle := strings.ToLower(filters.Q)
			if !strings.Contains(strings.ToLower(report.Title), needle) &&
				!strings.Contains(strings.ToLower(report.Text), needle) {
				continue
			}
		}
		filtered = append(filtered, report)
	}

	return inertia.Render("Laporan/Index", inertia.Props{
		"reports": filtered,
		"byType":  byType,
		"filters": filters,
		"total":   len(all),
	})
}

func Sync(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.Operate()); err != nil {
		return web.Fail(err)
	}

	count, err := services.From(r).Petabencana.Sync(r, 86400, "")
	if err != nil {
		inertia.Flash(r, "toast", "Gagal sinkron PetaBencana: "+err.Error())
	} else {
		inertia.Flash(r, "toast", "PetaBencana disinkronkan: "+itoa(count)+" laporan baru.")
	}

	return web.Redirect("/laporan")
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
