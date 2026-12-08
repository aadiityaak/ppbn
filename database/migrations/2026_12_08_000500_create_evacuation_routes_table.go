package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createEvacuationRoutesTable(ctx context.Context) error {
	return schema.Create(ctx, "evacuation_routes", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("volcano_id").Constrained().CascadeOnDelete()
		table.ForeignID("to_shelter_id").Nullable().References("shelters").NullOnDelete()
		table.String("name")
		table.String("corridor")
		table.String("from_area")
		table.Double("distance_km")
		table.Integer("estimated_minutes")
		table.String("difficulty")
		table.JSON("geometry")
		table.JSON("steps")
		table.String("status")
		table.Timestamps()

		table.Index("volcano_id")
	})
}
