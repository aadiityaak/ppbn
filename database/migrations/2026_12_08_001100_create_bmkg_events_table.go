package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createBmkgEventsTable(ctx context.Context) error {
	return schema.Create(ctx, "bmkg_events", func(table *schema.Blueprint) {
		table.ID()
		table.String("kind")
		table.String("external_id").Unique()
		table.Double("magnitude")
		table.Double("depth_km")
		table.Double("latitude")
		table.Double("longitude")
		table.String("region")
		table.String("tsunami_potential")
		table.String("felt")
		table.Timestamp("occurred_at")
		table.JSON("raw")
		table.Timestamp("fetched_at")
		table.Timestamps()

		table.Index("occurred_at")
	})
}
