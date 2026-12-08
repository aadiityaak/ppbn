package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSheltersTable(ctx context.Context) error {
	return schema.Create(ctx, "shelters", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("province_id").Constrained().CascadeOnDelete()
		table.ForeignID("volcano_id").Nullable().References("volcanoes").NullOnDelete()
		table.String("name")
		table.String("shelter_type")
		table.Double("latitude")
		table.Double("longitude")
		table.Integer("capacity")
		table.Integer("occupancy")
		table.String("address")
		table.JSON("facilities")
		table.String("status")
		table.Timestamps()

		table.Index("volcano_id")
	})
}
