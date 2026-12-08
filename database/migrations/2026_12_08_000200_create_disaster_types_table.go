package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createDisasterTypesTable(ctx context.Context) error {
	return schema.Create(ctx, "disaster_types", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Unique()
		table.String("name")
		table.String("category")
		table.String("color")
		table.String("icon")
		table.Text("description")
		table.String("petabencana_key").Nullable()
		table.Timestamps()
	})
}
