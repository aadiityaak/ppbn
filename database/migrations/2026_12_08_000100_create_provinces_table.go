package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createProvincesTable(ctx context.Context) error {
	return schema.Create(ctx, "provinces", func(table *schema.Blueprint) {
		table.ID()
		table.String("geo_id").Unique()
		table.String("bps_code")
		table.String("petabencana_code")
		table.String("name")
		table.String("island")
		table.String("capital")
		table.Double("latitude")
		table.Double("longitude")
		table.BigInteger("population")
		table.Double("area_km2")
		table.Integer("risk_index")
		table.Timestamps()
	})
}
