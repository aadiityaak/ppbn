package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createPredictionsTable(ctx context.Context) error {
	return schema.Create(ctx, "predictions", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("disaster_type_id").Constrained().CascadeOnDelete()
		table.ForeignID("province_id").Constrained().CascadeOnDelete()
		table.ForeignID("volcano_id").Nullable().References("volcanoes").NullOnDelete()
		table.String("title")
		table.String("hazard")
		table.Integer("risk_score")
		table.String("risk_level")
		table.Integer("confidence")
		table.Integer("window_hours")
		table.JSON("factors")
		table.Text("narrative")
		table.String("model_version")
		table.Timestamp("analyzed_at")
		table.Timestamp("expires_at")
		table.Timestamps()

		table.Index("risk_score")
		table.Index("analyzed_at")
	})
}
