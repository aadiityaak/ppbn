package seeders

import (
	"context"

	laravel "go.laravel.com"

	"app/models"

	"go.laravel.com/db"
	"go.laravel.com/model"
)

var All = []laravel.Seeder{
	{Name: "provinces", Run: provinces},
	{Name: "disaster-types", Run: disasterTypes},
	{Name: "volcanoes", Run: volcanoes},
	{Name: "shelters", Run: shelters},
	{Name: "evacuation-routes", Run: evacuationRoutes},
	{Name: "disasters", Run: disasters},
	{Name: "mitigations", Run: mitigations},
	{Name: "readiness", Run: readiness},
}

func provinceID(ctx context.Context, name string) (int64, error) {
	p, err := model.Query[models.Province]().WhereEq("name", name).First(ctx)
	if err != nil {
		return 0, err
	}

	return p.ID, nil
}

func volcanoID(ctx context.Context, name string) (int64, error) {
	v, err := model.Query[models.Volcano]().WhereEq("name", name).First(ctx)
	if err != nil {
		return 0, err
	}

	return v.ID, nil
}

func disasterTypeID(ctx context.Context, code string) (int64, error) {
	t, err := model.Query[models.DisasterType]().WhereEq("code", code).First(ctx)
	if err != nil {
		return 0, err
	}

	return t.ID, nil
}

func firstOrCreate[T any](ctx context.Context, lookup db.Values, values db.Values) error {
	_, _, err := model.FirstOrCreate[T](ctx, lookup, values)

	return err
}
