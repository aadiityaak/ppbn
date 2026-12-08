package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSolutionsTable(ctx context.Context) error {
	return schema.Create(ctx, "solutions", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("prediction_id").Constrained().CascadeOnDelete()
		table.Text("summary")
		table.String("priority")
		table.JSON("immediate_actions")
		table.JSON("short_term_actions")
		table.JSON("resource_needs")
		table.Text("evacuation_advice")
		table.BigInteger("estimated_population")
		table.BigInteger("estimated_cost_idr")
		table.String("provider")
		table.Timestamps()

		table.Index("prediction_id")
	})
}
