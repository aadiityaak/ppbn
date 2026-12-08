package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createReadinessItemsTable(ctx context.Context) error {
	return schema.Create(ctx, "readiness_items", func(table *schema.Blueprint) {
		table.ID()
		table.String("cycle")
		table.String("cluster")
		table.String("title")
		table.Text("description")
		table.String("indicator")
		table.BigInteger("target_value")
		table.BigInteger("achieved_value")
		table.String("unit")
		table.ForeignID("province_id").Nullable().References("provinces").NullOnDelete()
		table.String("status")
		table.Timestamps()

		table.Index("cycle", "cluster")
	})
}
