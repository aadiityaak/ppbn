package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createMitigationsTable(ctx context.Context) error {
	return schema.Create(ctx, "mitigations", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("disaster_type_id").Nullable().References("disaster_types").NullOnDelete()
		table.ForeignID("province_id").Nullable().References("provinces").NullOnDelete()
		table.String("pillar")
		table.String("title")
		table.Text("description")
		table.String("agency")
		table.BigInteger("budget_idr")
		table.Integer("progress")
		table.String("status")
		table.Integer("start_year")
		table.Integer("end_year")
		table.Text("impact")
		table.Timestamps()

		table.Index("pillar")
	})
}
