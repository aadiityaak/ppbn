package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createDisastersTable(ctx context.Context) error {
	return schema.Create(ctx, "disasters", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Unique()
		table.ForeignID("disaster_type_id").Constrained().CascadeOnDelete()
		table.ForeignID("province_id").Constrained().CascadeOnDelete()
		table.ForeignID("volcano_id").Nullable().References("volcanoes").NullOnDelete()
		table.String("title")
		table.String("location_name")
		table.Text("description")
		table.Double("latitude")
		table.Double("longitude")
		table.String("severity")
		table.String("status")
		table.String("cycle")
		table.Timestamp("started_at")
		table.Timestamp("ended_at").Nullable()
		table.BigInteger("affected_population")
		table.BigInteger("displaced_population")
		table.Integer("casualties")
		table.Integer("injured")
		table.BigInteger("damage_estimate_idr")
		table.String("source")
		table.String("external_id").Nullable()
		table.Timestamps()

		table.Index("disaster_type_id")
		table.Index("province_id")
		table.Index("status")
	})
}
