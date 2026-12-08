package bmkg

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/services"
)

func Index(r *web.Request) *web.Response {
	events, err := model.Query[models.BMKGEvent]().OrderByDesc("occurred_at").Limit(60).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	seen := make(map[string]bool, len(events))
	unique := events[:0]
	for _, event := range events {
		key := event.NaturalKey()
		if seen[key] {
			continue
		}
		seen[key] = true
		unique = append(unique, event)
	}
	events = unique

	latest, _ := model.Query[models.BMKGEvent]().OrderByDesc("occurred_at").First(r)
	felt, err := model.Query[models.BMKGEvent]().WhereEq("kind", "gempa_dirasakan").
		OrderByDesc("occurred_at").Limit(10).Get(r)
	if err != nil {
		return web.Fail(err)
	}
	significant, err := model.Query[models.BMKGEvent]().WhereEq("kind", "gempa_signifikan").
		OrderByDesc("occurred_at").Limit(10).Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("BMKG/Index", inertia.Props{
		"events":      events,
		"latest":      latest,
		"felt":        felt,
		"significant": significant,
	})
}

func Sync(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.Operate()); err != nil {
		return web.Fail(err)
	}

	count, err := services.From(r).BMKG.Sync(r)
	if err != nil {
		inertia.Flash(r, "toast", "Gagal sinkron BMKG: "+err.Error())
	} else {
		inertia.Flash(r, "toast", "BMKG disinkronkan: "+itoa(count)+" kejadian.")
	}

	return web.Redirect("/bmkg")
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
