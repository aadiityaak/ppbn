package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createVolcanoesTable(ctx context.Context) error {
	return schema.Create(ctx, "volcanoes", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("province_id").Constrained().CascadeOnDelete()
		table.String("name")
		table.Double("latitude")
		table.Double("longitude")
		table.Integer("elevation_m")
		table.Integer("status_level")
		table.String("status_label")
		table.String("volcano_type")
		table.String("last_eruption")
		table.Double("krb_radius_km")
		table.BigInteger("population_at_risk")
		table.BigInteger("evacuation_capacity")
		table.Text("description")
		table.String("monitoring_url")
		table.Timestamps()

		table.Index("province_id")
		table.Index("status_level")
	})
}
