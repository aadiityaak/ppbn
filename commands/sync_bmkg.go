package commands

import (
	"context"

	"go.laravel.com/console"

	"app/services"
)

type SyncBMKG struct{}

func (*SyncBMKG) Name() string { return "bmkg:sync" }

func (*SyncBMKG) Description() string {
	return "Tarik gempa terkini, dirasakan, dan signifikan dari BMKG"
}

func (*SyncBMKG) Run(ctx context.Context, out *console.Console) error {
	count, err := services.From(ctx).BMKG.Sync(ctx)
	if err != nil {
		return err
	}
	out.Successf("%d kejadian gempa BMKG disinkronkan.", count)

	return nil
}
