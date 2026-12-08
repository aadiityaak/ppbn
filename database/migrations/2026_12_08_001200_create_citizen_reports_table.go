package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createCitizenReportsTable(ctx context.Context) error {
	return schema.Create(ctx, "citizen_reports", func(table *schema.Blueprint) {
		table.ID()
		table.String("external_id").Unique()
		table.String("report_type")
		table.String("title")
		table.Text("text")
		table.Double("latitude")
		table.Double("longitude")
		table.String("report_status")
		table.String("source")
		table.String("image_url").Nullable()
		table.ForeignID("province_id").Nullable().References("provinces").NullOnDelete()
		table.Timestamp("reported_at")
		table.JSON("raw")
		table.Timestamp("synced_at")
		table.Timestamps()

		table.Index("report_type")
		table.Index("reported_at")
	})
}
